import os
import trimesh
import numpy as np

def create_model(name, color, primitive_type='cylinder'):
    height = 1.4
    radius = 0.25
    
    if primitive_type == 'cylinder':
        mesh = trimesh.creation.cylinder(radius=radius, height=height, sections=32)
    elif primitive_type == 'cone':
        mesh = trimesh.creation.cone(radius=0.4, height=height, sections=32)
    else:
        # Box
        mesh = trimesh.creation.box(extents=(0.5, height, 0.3))

    # We want the origin (0,0,0) to be at the TOP of the dress (the shoulders).
    # So we move the mesh DOWN by height / 2 so the pivot is exactly at the top.
    mesh.apply_translation([0, -height / 2, 0])

    # Apply color
    mesh.visual.vertex_colors = trimesh.visual.color.hex_to_rgba(color)
    
    os.makedirs('models', exist_ok=True)
    path = f'models/{name}.glb'
    mesh.export(path)
    print(f"Generated {path}")

def main():
    print("Generating long silhouette placeholder GLB models...")
    create_model('evening_gown', '#191970', 'cylinder')
    create_model('bridal_lehenga', '#FFD700', 'cone')
    create_model('cocktail_dress', '#50C878', 'box')
    create_model('organza_robe', '#DAA520', 'cylinder')

if __name__ == '__main__':
    main()
