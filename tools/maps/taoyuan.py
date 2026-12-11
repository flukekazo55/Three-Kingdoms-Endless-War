"""Build Taoyuan Valley's editable 3D scene and bake the Phaser terrain and prop textures."""
import json
import math
from pathlib import Path
import random
import sys

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]
sys.dont_write_bytecode = True
sys.path.insert(0, str(ROOT / "tools" / "icons"))
import icons as kit
import props as props

ASSETS = ROOT / "packages" / "game-assets" / "assets"
LAYOUT = json.loads((ROOT / "packages/game-engine/src/render/taoyuan-layout.json").read_text())
CHUNK = 1024
TILE = 512
UNITS = 50
ELEVATION = math.radians(29)
SINE = math.sin(ELEVATION)
COSINE = math.cos(ELEVATION)
UP = Vector((0, SINE, COSINE))
FORWARD = Vector((0, COSINE, -SINE))
M = {}


def ground_point(x, y, z=0):
    return x / UNITS, -y / (UNITS * SINE), z


def material(name, color, roughness=.78):
    return kit.mat(name, color, rough=roughness, coat=.0)


def textured(name, shades, scale, roughness=.79, periodic=False):
    mat = material(name, shades[1], roughness)
    tree = mat.node_tree
    noise = tree.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = scale
    noise.inputs["Detail"].default_value = 3
    position = tree.nodes.new("ShaderNodeNewGeometry").outputs["Position"]
    if periodic:
        # A torus embedding makes the meadow wrap at world chunk boundaries.
        noise.noise_dimensions = "4D"
        axes = tree.nodes.new("ShaderNodeSeparateXYZ")
        wrapped = tree.nodes.new("ShaderNodeCombineXYZ")
        tree.links.new(position, axes.inputs[0])
        for i, (axis, period) in enumerate((("X", CHUNK / UNITS), ("Y", CHUNK / (UNITS * SINE)))):
            factor = tree.nodes.new("ShaderNodeMath")
            factor.operation, factor.inputs[1].default_value = "MULTIPLY", math.tau / period
            tree.links.new(axes.outputs[axis], factor.inputs[0])
            for j, trig in enumerate(("COSINE", "SINE")):
                wave = tree.nodes.new("ShaderNodeMath")
                wave.operation = trig
                tree.links.new(factor.outputs[0], wave.inputs[0])
                target = wrapped.inputs[i * 2 + j] if i * 2 + j < 3 else noise.inputs["W"]
                tree.links.new(wave.outputs[0], target)
        tree.links.new(wrapped.outputs[0], noise.inputs["Vector"])
    else:
        tree.links.new(position, noise.inputs["Vector"])
    ramp = tree.nodes.new("ShaderNodeValToRGB")
    stops = ramp.color_ramp.elements
    for i, (at, color) in enumerate(zip((.17, .48, .84), shades)):
        stop = stops[i] if i < 2 else stops.new(at)
        stop.position, stop.color = at, (*color, 1)
    shader = tree.nodes["Principled BSDF"]
    tree.links.new(noise.outputs["Fac"], ramp.inputs[0])
    tree.links.new(ramp.outputs[0], shader.inputs["Base Color"])
    return mat


def materials():
    M["grass"] = textured("Valley meadow", [(0.08,.16,.060),(.22,.34,.119),(.40,.49,.195)], 4.4, periodic=True)
    M["verge"] = textured("Verge moss", [(.14,.20,.090),(.22,.285,.12),(.34,.367,.177)], 1.7)
    M["road"] = textured("Old gravel road", [(.205,.194,.122),(.32,.287,.181),(.45,.402,.247)], 2.7)
    M["court"] = textured("Weathered courtyard mortar", [(.18,.21,.168),(.29,.30,.244),(.40,.40,.33)], 2.2)
    M["water"] = textured("Jade Brook", [(.025,.155,.177),(.046,.289,.307),(.095,.42,.408)], 1.1, .32)
    M["shallows"] = textured("Shallows", [(.122,.249,.222),(.17,.35,.298),(.25,.44,.353)], 2.8, .50)
    M["bank"] = textured("River bank", [(.21,.21,.139),(.34,.30,.185),(.46,.38,.244)], 2.2)
    M["soil"] = textured("Silt and soil", [(.16,.117,.078),(.28,.195,.112),(.44,.30,.156)], 2.1)
    M["stones"] = [material(f"Cut limestone {i}", color) for i,color in enumerate([
        (.47,.46,.37),(.53,.51,.40),(.37,.40,.32),(.42,.43,.36),(.57,.53,.41),(.43,.43,.36)])]
    for key,color in {
        "rock":(.245,.281,.254), "rock_lt":(.39,.421,.358), "moss":(.20,.333,.131),
        "gravel":(.40,.35,.227), "ripple":(.22,.43,.421),
        "sprout":(.267,.412,.110), "sprout_lt":(.416,.531,.171), "sprout_dk":(.133,.262,.085),
        "wood":(.243,.112,.062), "wood_lt":(.401,.207,.101), "pillar":(.344,.105,.066), "coal":(.078,.071,.064),
        "plaster":(.765,.661,.458), "jade_trim":(.107,.242,.201), "roof":(.053,.160,.178), "roof_lt":(.104,.247,.244),
        "roof_red":(.245,.088,.054), "roof_red_lt":(.338,.138,.084), "brass":(.69,.405,.106),
        "lantern":(.75,.231,.063), "fabric":(.37,.093,.062), "bark":(.19,.098,.068),
        "pine":(.065,.216,.135), "pine_lt":(.135,.324,.178), "petal":(.616,.286,.323),
        "petal_lt":(.810,.437,.451), "petal_dk":(.439,.164,.211),
    }.items():
        M[key] = material(key.replace("_"," ").title(),color)
    M["lamp"] = kit.mat("Warm window paper",(.88,.60,.27),rough=.74,emit=(1,.59,.21),strength=.21,coat=0)


class Mesh:
    """Batch repeated terrain pieces into one mesh per layer."""
    def __init__(self):
        self.vertices, self.faces, self.indices, self.materials = [], [], [], []

    def polygon(self, points, mat):
        i = len(self.vertices)
        self.vertices.extend(points)
        self.face(tuple(range(i, i+len(points))),mat)

    def face(self, indices, mat):
        self.faces.append(indices)
        if mat not in self.materials:
            self.materials.append(mat)
        self.indices.append(self.materials.index(mat))

    def solid(self, points, bottom, top, mat, inset=.90):
        x = sum(p[0] for p in points)/len(points)
        y = sum(p[1] for p in points)/len(points)
        i, n = len(self.vertices), len(points)
        for scale,z in [(1,bottom),(1,top-.036),(inset,top)]:
            self.vertices.extend(ground_point(x+(p-x)*scale,y+(q-y)*scale,z) for p,q in points)
        self.face(tuple(reversed(range(i+2*n,i+3*n))),mat)
        for j in range(n):
            for k in (0,n):
                a,b=i+k+j,i+k+(j+1)%n
                self.face((a,a+n,b+n,b),mat)

    def create(self,name):
        data=bpy.data.meshes.new(name)
        data.from_pydata(self.vertices,[],self.faces)
        for mat in self.materials:
            data.materials.append(mat)
        for face,index in zip(data.polygons,self.indices):
            face.material_index=index
        obj=bpy.data.objects.new(name,data)
        bpy.context.collection.objects.link(obj)
        return obj


def ellipse(x,y,rx,ry,sides=44,rough=.0):
    return [(x+rx*math.cos(a)*(1+rough*math.sin(5*a+.3)),y+ry*math.sin(a)*(1+rough*math.sin(4*a)))
            for a in (i*math.tau/sides for i in range(sides))]


def smooth_path(nodes):
    result=[]
    for i in range(len(nodes)-1):
        a,b,c,d=(Vector(nodes[j]) for j in (max(0,i-1),i,i+1,min(len(nodes)-1,i+2)))
        for s in range(11):
            t=s/11
            point=.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t)
            result.append(tuple(point))
    return [*result,tuple(nodes[-1])]


def spaced_path(path, step):
    yield 0, path[0], (Vector(path[1]) - Vector(path[0])).normalized()
    length, next_at, index=0,step,1
    for a,b in zip(path,path[1:]):
        dx,dy=b[0]-a[0],b[1]-a[1]
        size=math.hypot(dx,dy)
        while size and next_at<=length+size:
            t=(next_at-length)/size
            yield index,(a[0]+dx*t,a[1]+dy*t),Vector((dx/size,dy/size))
            index+=1
            next_at+=step
        length+=size


def ribbon(mesh, points, width, z, mat, wobble=0):
    sides=[]
    for i,(x,y) in enumerate(points):
        a,b=points[max(0,i-1)],points[min(i+1,len(points)-1)]
        dx,dy=b[0]-a[0],b[1]-a[1]
        n=math.hypot(dx,dy)
        r=width/2 + wobble*math.sin(i*1.56)
        sides.append((ground_point(x-r*dy/n,y+r*dx/n,z),ground_point(x+r*dy/n,y-r*dx/n,z)))
    for a,b in zip(sides,sides[1:]):
        mesh.polygon((a[1],a[0],b[0],b[1]),mat)


def rect(x,y,w,h,angle):
    a,b=math.cos(angle),math.sin(angle)
    return [(x+px*a-py*b,y+px*b+py*a) for px,py in [(-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)]]


def stone(mesh,x,y,w,h,angle,z,rng,materials=None):
    a,b=math.cos(angle),math.sin(angle)
    poly=[]
    for px,py in [(-.50,-.32),(-.31,-.52),(.31,-.47),(.51,-.26),
                  (.49,.27),(.28,.49),(-.32,.51),(-.49,.31)]:
        px,py=(px+rng.uniform(-.06,.06))*w,(py+rng.uniform(-.07,.07))*h
        poly.append((x+px*a-py*b,y+px*b+py*a))
    mesh.solid(poly,z-.056,z,rng.choice(materials or M["stones"]))


def terrain():
    rng=random.Random(650218)
    surfaces,shards,crops=Mesh(),Mesh(),Mesh()
    roads=[(road["width"],smooth_path(road["points"])) for road in LAYOUT["roads"]]
    water=smooth_path(LAYOUT["stream"]["points"])
    stream_width=LAYOUT["stream"]["width"]

    for width,path in roads:
        ribbon(surfaces,path,width+31,.016,M["verge"],8)
        ribbon(surfaces,path,width,.031,M["road"],5)
        for i,(x,y),tangent in spaced_path(path,33):
            if (x/232)**2+((y-24)/176)**2 < 1 or min(math.hypot(a-x,b-y) for a,b in water)<74:
                continue
            nx,ny=-tangent.y,tangent.x
            angle=math.atan2(tangent.y,tangent.x)
            for lane in (-1,0,1):
                offset=lane*width*.31
                stone(shards,x+nx*offset+rng.uniform(-7,7),y+ny*offset+rng.uniform(-4,4),rng.uniform(25,35),
                      rng.uniform(22,29),angle+rng.uniform(-.24,.24),.096+rng.uniform(-.012,.018),rng)
            if i%3==0:
                side=rng.choice((-1,1))
                stone(shards,x+nx*side*(width*.5+9),y+ny*side*(width*.5+9),16,13,angle,.073,rng,[M["gravel"],M["moss"]])

    # Limestone courtyard, with a bronze compass inlay kept level with the floor.
    for rx,ry,z,mat in [(267,197,.044,M["verge"]),(247,181,.054,M["court"])]:
        surfaces.polygon([ground_point(a,b,z) for a,b in reversed(ellipse(0,26,rx,ry,64,.042))],mat)
    for row in range(-7,8):
        for col in range(-10,11):
            x=col*29+(row%2)*14+rng.uniform(-3,3)
            y=26+row*24+rng.uniform(-2,2)
            if (x/240)**2+((y-26)/175)**2<1:
                stone(shards,x,y,27+rng.uniform(-2,2),22+rng.uniform(-2,2),rng.uniform(-.20,.20),.104+rng.uniform(-.014,.020),rng)
    for i in range(56):
        a=math.tau*i/56
        stone(shards,math.cos(a)*74,44+math.sin(a)*55,9,7,a+math.pi/2,.139,rng,[M["brass"]])
    for i in range(4):
        a=math.tau*i/4
        x,y=48*math.cos(a),44+35*math.sin(a)
        surfaces.polygon([ground_point(x+px,y+py,.141) for px,py in reversed(rect(0,0,9,9,a+math.pi/4))],M["brass"])

    # Stream, shallow stone-edged garden pool, and the crossing on the main east road.
    ribbon(surfaces,water,stream_width+54,.045,M["bank"],9)
    ribbon(surfaces,water,stream_width+24,.066,M["shallows"],7)
    ribbon(surfaces,water,stream_width,.077,M["water"],6)
    for i,(x,y),tangent in spaced_path(water,38):
        nx,ny=-tangent.y,tangent.x
        for side in (-1,1):
            r=(stream_width/2+14+rng.uniform(-6,8))*side
            if abs(y-97)>65 and i%2:
                stone(shards,x+nx*r,y+ny*r,rng.uniform(16,34),rng.uniform(14,24),rng.random()*2,.15+rng.uniform(0,.12),rng,
                      [M["rock"],M["rock_lt"],M["moss"]])
        if i%3==0:
            a=math.atan2(tangent.y,tangent.x)
            # Soft glints across the current, painted as shallow geometry.
            surfaces.polygon([ground_point(px,py,.080) for px,py in reversed(rect(x+nx*11,y+ny*11,17,2.2,a))],M["ripple"])

    for rx,ry,z,mat in [(109,81,.053,M["bank"]),(98,72,.071,M["shallows"]),(84,61,.080,M["water"])]:
        surfaces.polygon([ground_point(x,y,z) for x,y in reversed(ellipse(-477,229,rx,ry,44,.058))],mat)
    for i,(x,y) in enumerate(ellipse(-477,229,95,70,23,.055)):
        stone(shards,x,y,25,18,i*.45,.16+rng.uniform(0,.075),rng,[M["rock_lt"],M["moss"],M["rock"]])

    bridge_x,bridge_y=634,96
    for i in range(-5,6):
        x=bridge_x+i*16
        z=.18+.31*(1-(i/6)**2)
        for j in range(-2,3):
            stone(shards,x,bridge_y+j*16,18,18,0,z,rng)
        for side in (-1,1):
            stone(shards,x,bridge_y+side*46,19,13,0,z+.11,rng,[M["rock_lt"]])


    for cx,cy,w,h,degrees in LAYOUT["fields"]:
        a=math.radians(degrees)
        ca,sa=math.cos(a),math.sin(a)
        def field_pos(x,y):
            return cx+x*ca-y*sa,cy+x*sa+y*ca
        for span,depth,z,mat in [(w+12,h+12,.035,M["bank"]),(w,h,.062,M["soil"])]:
            crops.solid(rect(cx,cy,span,depth,a),.014,z,mat,.965)
        for row in range(-2,3):
            x,y=field_pos(0,row*h/6)
            crops.solid(rect(x,y,w*.87,7,a),.060,.116,M["bank"],.90)
            for col in range(-7,8):
                x,y=field_pos(col*w/17+rng.uniform(-1.8,1.8),row*h/6+rng.uniform(-2,2))
                for blade in (-1,0,1):
                    tip=ground_point(x+blade*3,y-2,.18+rng.uniform(.015,.08))
                    crops.polygon([ground_point(x-1.2,y,.107),ground_point(x+1.2,y+.8,.11),tip],
                                  M[rng.choice(("sprout","sprout_lt","sprout_dk"))])
    # Low meadow tufts add a little geometric relief in open areas.
    paths = [point for _,path in roads for point in path]
    for _ in range(2350):
        x,y=rng.uniform(-2048,2048),rng.uniform(-2048,2048)
        if (x/285)**2+((y-26)/215)**2 < 1 or ((x+477)/135)**2+((y-229)/110)**2 < 1:
            continue
        if any((a-x)**2+(b-y)**2<74**2 for a,b in paths) or any((a-x)**2+(b-y)**2<90**2 for a,b in water):
            continue
        for i in (-1,0,1):
            a=rng.uniform(2.1,4.2)
            crops.polygon([ground_point(x-1.2+i*2,y,.012),ground_point(x+1.1+i*2,y+.5,.016),
                           ground_point(x+i*a,y-1,.065+rng.uniform(.015,.07))], M["moss" if i!=0 else "sprout"])
    surfaces.create("Roadbeds, waterways and courtyard")
    shards.create("Beveled paving, banks and bridge")
    crops.create("Terraced barley gardens")


def landmark_shadows():
    """Bake feathered contact shadows into the gameplay tiles for world-anchored props."""
    mat=bpy.data.materials.new("Soft directional contact shadows")
    mat.use_nodes=True
    mat.surface_render_method="BLENDED"
    tree=mat.node_tree
    tree.nodes.clear()
    coord=tree.nodes.new("ShaderNodeTexCoord")
    radius=tree.nodes.new("ShaderNodeVectorMath")
    radius.operation="DISTANCE"
    radius.inputs[1].default_value=(.5,.5,0)
    tree.links.new(coord.outputs["UV"],radius.inputs[0])
    strength=tree.nodes.new("ShaderNodeValToRGB")
    strength.color_ramp.interpolation="EASE"
    strength.color_ramp.elements[0].color=(.36,.36,.36,1)
    strength.color_ramp.elements[1].position=.51
    strength.color_ramp.elements[1].color=(0,0,0,1)
    tree.links.new(radius.outputs["Value"],strength.inputs[0])
    clear=tree.nodes.new("ShaderNodeBsdfTransparent")
    dark=tree.nodes.new("ShaderNodeEmission")
    dark.inputs["Color"].default_value=(.028,.045,.039,1)
    mix=tree.nodes.new("ShaderNodeMixShader")
    tree.links.new(strength.outputs["Color"],mix.inputs[0])
    tree.links.new(clear.outputs[0],mix.inputs[1])
    tree.links.new(dark.outputs[0],mix.inputs[2])
    output=tree.nodes.new("ShaderNodeOutputMaterial")
    tree.links.new(mix.outputs[0],output.inputs["Surface"])
    sizes={
        "inn":(255,124,41,-72),"hall":(198,102,35,-55),"house":(198,102,31,-53),
        "gate":(185,62,46,-47),"peach":(146,82,41,-52),"pine":(151,85,39,-63),
        "shrine":(94,62,20,-39),"stall":(92,56,19,-31),"lantern":(54,43,25,-35),"rocks":(119,67,16,-20),
        "bridge-rail":(170,27,3,-5),
    }
    mesh=Mesh()
    for site in [*LAYOUT["landmarks"],*(dict(name="inn",x=x,y=y) for x,y in LAYOUT["inns"])]:
        width,height,dx,dy=sizes[site["name"]]
        points=rect(site["x"]+dx,site["y"]+dy,width,height,-.14)
        mesh.polygon([ground_point(x,y,.16) for x,y in reversed(points)],mat)
    obj=mesh.create("Ground contact shadows for the baked terrain")
    uv=obj.data.uv_layers.new()
    for i,loop in enumerate(uv.data):
        loop.uv=((0,1),(1,1),(1,0),(0,0))[i%4]
    return obj



def block(w,d,h,x,y,z,mat,bevel=.045):
    return props.block(w,d,h,x,y,z,M[mat],bevel)


def rod(radius,a,b,mat):
    return props.rod3(radius,a,b,M[mat])


def lantern(x,y,z,large=False):
    r=.142 if large else .11
    kit.ball(r,(x,y,z),M["lantern"],(.84,.84,1.2))
    rod(r*.49,(x,y,z-.18),(x,y,z-.125),"brass")
    rod(.012,(x,y,z+.12),(x,y,z+.31),"wood")
    rod(.024,(x,y,z-.17),(x,y,z-.30),"fabric")


def roof(cx,cy,z,w,d,rise,red=False):
    roof_mat=M["roof_red" if red else "roof"]
    tile_mat=M["roof_red_lt" if red else "roof_lt"]
    length=13+int(w*5)
    points,faces=[],[]
    def point(x,t,side):
        return Vector((cx+x*(1-.26*t),cy+side*d*(1-t),z+rise*t**1.33+.31*abs(x/w)**4))
    for side in (-1,1):
        start=len(points)
        for i in range(length+1):
            x=w*(2*i/length-1)
            for j in range(7):
                points.append(point(x,j/6,side))
        for i in range(length):
            for j in range(6):
                a=start+7*i+j
                face=(a,a+7,a+8,a+1)
                faces.append(face if side<0 else face[::-1])
        for i in range(length):
            x=w*(2*(i+.5)/length-1)
            for j in range(3):
                a=point(x,j/3,side)+Vector((0,0,.026))
                b=point(x,(j+1.13)/3 if j<2 else 1,side)+Vector((0,0,.026))
                props.rod3(.033 if j else .045,a,b,tile_mat if i%4==0 else roof_mat)
        for side_x in (-w,w):
            for i in range(6):
                rod(.049,point(side_x,i/6,side),point(side_x,(i+1)/6,side),"wood_lt")
    mesh=bpy.data.meshes.new("Swept clay tile canopy")
    mesh.from_pydata(points,[],faces)
    mesh.materials.append(roof_mat)
    obj=bpy.data.objects.new("Swept clay tile canopy",mesh)
    bpy.context.collection.objects.link(obj)
    thickness=obj.modifiers.new("Tile bed","SOLIDIFY")
    thickness.thickness=.12
    for i in range(length):
        a=point(w*(2*i/length-1),1,1)+Vector((0,0,.056))
        b=point(w*(2*(i+1)/length-1),1,1)+Vector((0,0,.056))
        rod(.063,a,b,"wood_lt")
    for side in (-1,1):
        tip=point(side*w,1,1)+Vector((0,0,.053))
        rod(.058,tip,tip+Vector((side*.19,0,.21)),"brass")


def panel(x,y,z,w,h,light=True):
    block(w+.10,.09,h+.10,x,y,z-.04,"wood",.024)
    block(w,.043,h,x,y-.057,z,"lamp" if light else "jade_trim",.016)
    for xoff in (-w/3,0,w/3):
        block(.023,.033,h,x+xoff,y-.086,z,"wood",.009)
    block(w,.034,.025,x,y-.082,z+h/2,"wood",.007)


def building(inn=False, red=False):
    w=4.54 if inn else 3.14
    h=1.78 if inn else 1.38
    depth=2.46 if inn else 2.03
    left=w/2-.16
    cy=depth/2+.22
    block(w+.26,depth+.15,.19,0,cy-.04,0,"rock_lt",.08)
    block(w,depth,.22,0,cy,.15,"rock",.049)
    block(w-.11,depth-.11,h,0,cy,.29,"plaster",.072)
    for y in (.24,depth+.10):
        for x in (-left,left):
            rod(.092,(x,y,.29),(x,y,h+.44),"pillar")
        block(w+.05,.16,.15,0,y,h+.17,"wood")
        block(w+.12,.165,.12,0,y,.34,"wood")
    for x in (-left,left):
        for y in (cy-.38,cy+.48):
            block(.17,.16,h-.08,x,y,.38,"wood",.018)
    block(1.40 if inn else .92,.15,h*.83,.01,.21,.30,"coal",.050)
    # Deep cedar doorway and window frames give the building a readable front in a small sprite.
    opening=1.20 if inn else .78
    for i in range(7):
        x=(i/6-.5)*opening
        block(opening/7-.006,.045,h*.73,x,.116,.32,"wood_lt" if i%3==0 else "wood",.009)
    block(opening+.35,.38,.10,0,.22,.10,"rock_lt",.042)
    for side in (-1,1):
        panel(side*w*.34,.195,.64,.60 if inn else .48,.60 if inn else .43)
        lantern(side*w*.39,.125,h*.80,inn)
        rod(.046,(side*left,.205,h*.72),(side*(left-.26),.205,h+.20),"wood_lt")
    if inn:
        block(1.57,.09,.26,0,.077,1.58,"coal",.023)
        bpy.ops.object.text_add(location=(0,.025,1.69),rotation=(math.pi/2,0,0))
        obj=bpy.context.object
        obj.data.body,obj.data.size,obj.data.extrude="BROOK INN",.16,.003
        obj.data.align_x,obj.data.align_y="CENTER","CENTER"
        obj.data.materials.append(M["brass"])
    roof(0,cy,h+.34,w/2+.18,depth/2+.10,.79 if inn else .65,red)
    if inn:
        block(2.21,1.42,.62,0,cy+.31,h+1.02,"jade_trim",.04)
        panel(0,cy-.44,h+1.29,.73,.29)
        roof(0,cy+.33,h+1.61,1.33,.88,.48)


def gate():
    for x in (-1.47,1.47):
        block(.56,.61,.22,x,.31,0,"rock_lt",.064)
        block(.36,.37,.23,x,.31,.16,"rock",.034)
        rod(.147,(x,.31,.29),(x,.31,2.39),"pillar")
        rod(.12,(x,.70,.27),(x,.70,2.34),"wood")
        rod(.075,(x,.33,1.65),(x*.71,.33,2.12),"wood_lt")
        lantern(x*.72,.105,1.75)
    block(3.48,.32,.24,0,.34,2.10,"wood",.041)
    block(1.26,.13,.36,0,.14,1.90,"jade_trim",.034)
    for x in (-.31,0,.31):
        kit.gem(.055,(x,.057,2.08),M["brass"])
    roof(0,.66,2.34,2.02,.63,.56)
    roof(0,.74,2.89,1.18,.45,.39,True)


def shrine():
    block(1.78,1.21,.19,0,.65,0,"rock_lt",.092)
    block(1.42,.93,.16,0,.66,.16,"rock",.062)
    for x in (-.52,.52):
        rod(.075,(x,.49,.28),(x,.49,1.64),"wood")
        rod(.075,(x,.98,.28),(x,.98,1.64),"wood")
    block(.62,.50,.45,0,.77,.33,"jade_trim",.055)
    lantern(0,.51,1.05,True)
    roof(0,.73,1.54,1.00,.63,.44,True)


def stall():
    block(1.58,.62,.11,0,.49,0,"rock",.041)
    block(1.43,.61,.35,0,.50,.12,"wood",.052)
    block(1.60,.74,.11,0,.48,.42,"wood_lt",.049)
    for x in (-.60,.60):
        rod(.055,(x,.38,.52),(x,.38,1.50),"wood")
        rod(.055,(x,.91,.52),(x,.91,1.64),"wood")
    for i in range(9):
        x=(i-4)*.177
        mat="fabric" if i%3 else "brass"
        board=block(.18,.74,.063,x,.59,1.51,mat,.014)
        board.rotation_euler.x=.19
        block(.177,.05,.13,x,.23,1.41,mat,.027)
    for x,y in ((-.41,.42),(-.13,.55),(.31,.40)):
        kit.ball(.127,(x,y,.66),M["wood_lt"],(1,.96,1.19))
        kit.ball(.077,(x,y,.80),M["plaster"],(1,1,.47))


def standing_lamp():
    block(.45,.44,.16,0,.26,0,"rock",.049)
    rod(.067,(0,.27,.10),(0,.27,1.64),"wood")
    rod(.043,(0,.27,1.56),(.41,.27,1.56),"wood_lt")
    lantern(.33,.25,1.17,True)
    roof(.17,.34,1.68,.50,.32,.25)


def ico(location,scale,mat,subdivision=2):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=1,subdivisions=subdivision,location=location)
    obj=bpy.context.object
    obj.scale=scale
    return kit._finish(obj,M[mat],smooth=True)


def tree(peach=False):
    rng=random.Random(771 if peach else 809)
    cy=.66
    rod(.16,(-.12,cy,0),(.038,cy+.05,1.16),"bark")
    rod(.123,(.025,cy+.05,1.03),(.22,cy+.08,2.15),"bark")
    if peach:
        positions=[(-.74,.81,1.64,.60),(.67,.66,1.79,.61),(-.38,.70,2.03,.62),(.25,.76,2.33,.66),
                   (.41,1.01,1.71,.59),(0,.62,1.62,.63)]
        colors=("petal","petal_lt","petal_dk")
    else:
        positions=[(-.64,.81,1.24,.62),(.71,.87,1.40,.58),(-.37,.71,1.76,.59),
                   (.52,.97,1.96,.55),(.19,.72,2.46,.60),(.11,.71,2.80,.37)]
        colors=("pine","pine_lt","pine")
    for x,y,z,r in positions:
        rod(.067,(.04,cy,1.1 if z<2 else 1.63),(x*.89,y,z-.04),"bark")
        ico((x,y,z),(r,r*.74,r*(.65 if peach else .52)),colors[0],3)
        for i in range(9):
            a=rng.uniform(0,math.tau)
            distance=rng.uniform(r*.48,r*.90)
            size=rng.uniform(.12,.27)
            ico((x+math.cos(a)*distance,y+math.sin(a)*distance*.64,z+rng.uniform(-.10,.27)),(size,size*.74,size*.62),
                colors[1 if i%4==0 else 2 if i%3==0 else 0],2)


def rocks():
    for i,(x,y,z,w,h,d) in enumerate([(-.43,.51,.28,.49,.50,.38),(.28,.75,.59,.69,.63,.67),(.62,.99,.26,.43,.40,.38)]):
        obj=ico((x,y,z),(w,h,d),"rock" if i%2 else "rock_lt",2)
        obj.rotation_euler=(.23,.21+i*.18,.57*i)
        ico((x-.10,y-.06,z+d*.63),(w*.61,h*.52,d*.27),"moss",2)



def bridge_railing():
    """Raised stone posts draw at the two bridge edges so a crossing has a near and far rail."""
    span=3.45
    rail_y=.19
    step=span/6
    def crown(x):
        return .64+.22*(1-(x/(span*.5))**2)
    for i in range(7):
        x=(i-3)*step
        top=crown(x)
        block(.138,.19,.14,x,rail_y,top-.075,"rock_lt",.03)
        rod(.057,(x,rail_y,.20),(x,rail_y,top),"rock")
        if i<6:
            next_x=x+step
            rod(.055,(x,rail_y,top-.143),(next_x,rail_y,crown(next_x)-.143),"rock_lt")
    for x in (-span*.5,span*.5):
        block(.23,.26,.173,x,rail_y,.16,"rock_lt",.043)
        kit.ball(.092,(x,rail_y,crown(x)+.092),M["rock_lt"],(1,1,.52))

BUILDERS={
    "inn":lambda: building(inn=True),
    "hall":lambda: building(red=True),
    "house":building,
    "gate":gate,
    "shrine":shrine,
    "stall":stall,
    "lantern":standing_lamp,
    "pine":tree,
    "peach":lambda: tree(peach=True),
    "rocks":rocks,
    "bridge-rail":bridge_railing,
}
YAW={"inn":-12,"hall":-34,"house":28,"gate":-15,"shrine":19,"lantern":12,"rocks":-12,"stall":22}


def lighting():
    scene=bpy.context.scene
    sun=bpy.data.lights.new("Late morning sunlight","SUN")
    sun.energy,sun.angle,sun.color=2.0,math.radians(9),(1,.91,.74)
    obj=bpy.data.objects.new("Late morning sunlight",sun)
    scene.collection.objects.link(obj)
    obj.rotation_euler=Vector((.37,.36,-1)).to_track_quat("-Z","Y").to_euler()
    world=scene.world.node_tree.nodes["Background"]
    world.inputs["Color"].default_value=(.52,.64,.77,1)
    world.inputs["Strength"].default_value=.46


def camera():
    data=bpy.data.cameras.new("Taoyuan orthographic camera")
    data.type,data.clip_end="ORTHO",900
    obj=bpy.data.objects.new(data.name,data)
    bpy.context.collection.objects.link(obj)
    obj.rotation_euler=(math.pi/2-ELEVATION,0,0)
    bpy.context.scene.camera=obj
    return obj


def frame(cam,x,y,span):
    cam.location=Vector((x/UNITS,0,0))+UP*(-y/UNITS)-FORWARD*160
    cam.data.ortho_scale=span/UNITS


def save_image(path,pixels):
    scene=bpy.context.scene
    scene.render.resolution_x=scene.render.resolution_y=pixels
    scene.render.filepath=str(path)
    bpy.ops.render.render(write_still=True)


def instantiate_landmarks():
    prototypes={}
    for name,build in BUILDERS.items():
        before=set(bpy.context.scene.objects)
        build()
        if name in YAW:
            parts=set(bpy.context.scene.objects)-before
            root=bpy.data.objects.new(f"{name} orientation",None)
            bpy.context.collection.objects.link(root)
            for obj in parts:
                obj.parent=root
            root.rotation_euler.z=math.radians(YAW[name])
            bpy.context.view_layer.update()
            root.location.y=-min((obj.matrix_world @ Vector(corner)).y for obj in parts for corner in obj.bound_box)
        parts=set(bpy.context.scene.objects)-before
        collection=bpy.data.collections.new(f"Kit • {name}")
        for obj in parts:
            for old in list(obj.users_collection):
                old.objects.unlink(obj)
            collection.objects.link(obj)
        prototypes[name]=collection
    all_landmarks=LAYOUT["landmarks"] + [dict(name="inn", x=x, y=y) for x,y in LAYOUT["inns"]]
    for landmark in all_landmarks:
        name,x,y=landmark["name"],landmark["x"],landmark["y"]
        obj=bpy.data.objects.new(f"{name.title()} at {x}, {y}",None)
        bpy.context.collection.objects.link(obj)
        obj.instance_type="COLLECTION"
        obj.instance_collection=prototypes[name]
        obj.location=ground_point(x,y,.03)
        if landmark.get("flip"):
            obj.scale.x=-1


def main():
    modes=set(sys.argv[sys.argv.index("--")+1:]) if "--" in sys.argv else set()
    kit.reset()
    kit.setup_render()
    materials()
    props.materials()
    props.ELEVATION=math.degrees(ELEVATION)
    scene=bpy.context.scene
    scene.view_settings.exposure=.025
    scene.render.image_settings.compression=68
    scene.render.film_transparent=False
    cam=camera()
    lighting()
    grass=Mesh()
    grass.polygon([ground_point(x,y) for x,y in reversed(rect(0,0,12500,12500,0))],M["grass"])
    grass.create("Seamless valley meadow")
    out=ASSETS/"terrain"
    out.mkdir(exist_ok=True)
    if not modes or modes=={"terrain"}:
        frame(cam,CHUNK/2,CHUNK/2,CHUNK)
        scene.render.image_settings.file_format="WEBP"
        scene.render.image_settings.quality=94
        save_image(out/"valley-meadow.webp",TILE)
    terrain()
    shadows=landmark_shadows()
    if modes=={"preview"}:
        frame(cam,210,0,1420)
        path=Path("/tmp") / "taoyuan-3d-terrain-preview.png"
        save_image(path,780)
        return
    if not modes or modes=={"terrain"}:
        for y in range(-2,2):
            for x in range(-2,2):
                frame(cam,(x+.5)*CHUNK,(y+.5)*CHUNK,CHUNK)
                size=768 if x in (-1,0) and y in (-1,0) else TILE
                save_image(out/f"terrain-taoyuan-{x}-{y}.webp",size)
    scene.render.image_settings.file_format="PNG"
    if not modes or modes=={"scene"}:
        shadows.hide_render=True  # Full scene uses the sunlight shadows from its actual models.
        instantiate_landmarks()
        frame(cam,170,-20,1740)
        scene.render.resolution_x=scene.render.resolution_y=1120
        scene.render.filepath="//taoyuan-preview.png"
        bpy.context.preferences.filepaths.save_version=0
        bpy.ops.wm.save_as_mainfile(filepath=str(ASSETS/"models"/"taoyuan-valley.blend"),compress=True)
        save_image(Path("/tmp")/"taoyuan-valley-blender.png",1024)
    if not modes or modes=={"props"}:
        scene.render.film_transparent=True
        for key,build in BUILDERS.items():
            prop_key=f"prop-valley-{key}"
            if key in YAW:
                props.YAW[prop_key]=YAW[key]
            props.render(prop_key,build)


if __name__ == "__main__":
    main()
