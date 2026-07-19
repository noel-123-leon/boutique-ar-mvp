import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export class SceneRenderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.scene = new THREE.Scene();
        
        const aspect = window.innerWidth / window.innerHeight;
        this.camera = new THREE.OrthographicCamera(-aspect, aspect, 1, -1, 0.1, 100);
        this.camera.position.z = 5;
        
        this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
        this.scene.add(ambientLight);
        
        const directionalLight = new THREE.DirectionalLight(0xffffff, 1.0);
        directionalLight.position.set(1, 1, 2);
        this.scene.add(directionalLight);

        this.loader = new GLTFLoader();
        
        // Use a Group as an explicit anchor point for the garment
        this.anchorGroup = new THREE.Group();
        this.scene.add(this.anchorGroup);
        
        this.currentGarment = null;

        // Base width for scaling relative to shoulder distance
        this.baseShoulderWidth = 0.5; 
        
        // Smoothing parameters (LERP factor ~0.2)
        this.targetPos = new THREE.Vector3();
        this.targetScale = new THREE.Vector3(1, 1, 1);
        
        window.addEventListener('resize', this.onWindowResize.bind(this));
    }

    onWindowResize() {
        const aspect = window.innerWidth / window.innerHeight;
        this.camera.left = -aspect;
        this.camera.right = aspect;
        this.camera.top = 1;
        this.camera.bottom = -1;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    loadGarment(assetPath) {
        if (this.currentGarment) {
            this.anchorGroup.remove(this.currentGarment);
        }

        this.loader.load(assetPath, (gltf) => {
            this.currentGarment = gltf.scene;
            
            // Automatically align the bounding box of real 3D assets so the top center of the mesh is at the origin (0,0,0)
            const box = new THREE.Box3().setFromObject(this.currentGarment);
            const center = box.getCenter(new THREE.Vector3());
            
            // Shift the geometry so that its top center matches the local origin (shoulder anchor)
            this.currentGarment.position.x = -center.x;
            this.currentGarment.position.y = -(box.max.y); 
            this.currentGarment.position.z = -center.z;
            
            this.anchorGroup.add(this.currentGarment);
            this.anchorGroup.visible = false;
        }, undefined, (error) => {
            console.error("Error loading GLTF:", error);
        });
    }

    updatePose(poseData) {
        if (!this.currentGarment) return;

        if (!poseData) {
            this.anchorGroup.visible = false;
            return;
        }

        this.anchorGroup.visible = true;

        const aspect = window.innerWidth / window.innerHeight;
        
        // Map Normalized [0, 1] to Orthographic Bounds
        // Mirrored X mapping (since video is scaleX(-1))
        const mappedX = ((1 - poseData.midX) - 0.5) * 2 * aspect;
        // Y mapping: Top is 1, Bottom is -1
        const mappedY = -(poseData.midY - 0.5) * 2;

        // Dynamic Depth Scaling (Z-Axis Matrix logic in Orthographic via Scale)
        // Combining 2D shoulder distance with a z-depth influence factor
        const orthoDistance = poseData.distance * 2 * aspect;
        
        // Base scale from pixel width between shoulders
        let scaleFactor = orthoDistance / this.baseShoulderWidth;
        
        // Integrate MediaPipe's normalized tracking depth (midZ) for extra depth variance smoothing
        // Negative midZ means closer to camera, positive means further away.
        const zDepthModifier = 1.0 - (poseData.midZ * 0.5);
        scaleFactor *= zDepthModifier;

        // Explicitly anchor the group to the shoulder midpoint
        this.targetPos.set(mappedX, mappedY, 0);
        this.targetScale.set(scaleFactor, scaleFactor, scaleFactor);
    }

    render() {
        // Apply Exponential Moving Average (LERP factor of 0.2) to prevent jittering
        if (this.currentGarment) {
            this.anchorGroup.position.lerp(this.targetPos, 0.2);
            this.anchorGroup.scale.lerp(this.targetScale, 0.2);
        }

        this.renderer.render(this.scene, this.camera);
        requestAnimationFrame(this.render.bind(this));
    }
}
