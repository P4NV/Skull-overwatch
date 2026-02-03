import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';

function SkullTracker() {
    const canvasRef = useRef(null);
    const skullRef = useRef(null);
    const scaleRef = useRef(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const mousePos = useRef({ x: 0, y: 0 });

    // ============================================
    // 🎨 CUSTOMIZATION SETTINGS - CHANGE THESE!
    // ============================================

    // CANVAS SIZE (must match App.css)
    const CANVAS_WIDTH = 1920;
    const CANVAS_HEIGHT = 1000;

    // BACKGROUND COLOR (hex format)
    const BACKGROUND_COLOR = 0x1a1a2e; // Dark gray/black
    // Try: 0x000000 (black), 0x1a1a2e (dark blue), 0x2d2d2d (dark gray)

    // LIGHTING COLORS & INTENSITY
    const AMBIENT_LIGHT_COLOR = 0xffffff;    // White ambient light
    const AMBIENT_LIGHT_INTENSITY = 1.4;     // 0.0 to 1.0

    const DIRECTIONAL_LIGHT_COLOR = 0xffffff; // Main white light
    const DIRECTIONAL_LIGHT_INTENSITY = 1;    // 0.0 to 2.0

    const POINT_LIGHT_1_COLOR = 0xff0000;     // Red accent light
    const POINT_LIGHT_1_INTENSITY = 0.8;      // 0.0 to 2.0

    const POINT_LIGHT_2_COLOR = 0x00ff00;     // Green accent light
    const POINT_LIGHT_2_INTENSITY = 0.5;      // 0.0 to 2.0

    // MOUSE TRACKING SETTINGS
    const MOUSE_SENSITIVITY_HORIZONTAL = 0.6; // How much it rotates left/right (0.1 to 1.0)
    const MOUSE_SENSITIVITY_VERTICAL = 0.5;   // How much it rotates up/down (0.1 to 1.0)
    const TRACKING_DELAY = 0.05;              // How slowly it follows (0.01 = slow, 0.1 = fast)
    const INVERT_HORIZONTAL = false;          // Set to true to invert left/right
    const INVERT_VERTICAL = false;            // Set to true to invert up/down

    // SKULL POSITION & SIZE
    const SKULL_SCALE = 5;                    // Size multiplier (1 to 5)
    const CAMERA_DISTANCE = 6;                // How far camera is from skull (3 to 10)
    const X_SKULL_POSITION = 4;

    // ANIMATION SETTINGS
    const FLOATING_SPEED = 0.0008;            // Speed of up/down float (0.0005 to 0.002)
    const FLOATING_AMOUNT = 0.1;              // How much it floats (0.05 to 0.3)
    const BREATHING_SPEED = 0.0003;           // Speed of breathing animation (0.0001 to 0.001)
    const BREATHING_AMOUNT = 0.015;           // How much it breathes (0.01 to 0.05)

    // INITIAL ROTATION (adjust if skull faces wrong direction)
    const INITIAL_ROTATION_X = 0.2;             // Tilt forward/back (try: 0, Math.PI)
    const INITIAL_ROTATION_Y = 0;             // Turn left/right (try: 0, Math.PI, Math.PI/2, -Math.PI/2)
    const INITIAL_ROTATION_Z = 0;             // Roll left/right (usually keep at 0)

    // ============================================
    // END OF CUSTOMIZATION SETTINGS
    // ============================================

    useEffect(() => {
        if (!canvasRef.current) return;

        const canvas = canvasRef.current;

        // Scene setup
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(BACKGROUND_COLOR);

        // Camera
        const camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        camera.position.z = CAMERA_DISTANCE;

        // Renderer
        const renderer = new THREE.WebGLRenderer({
            canvas: document.querySelector('#canvas'),
            antialias: true,
            alpha: true
        });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        renderer.shadowMap.enabled = true;
        camera.position.setZ(5);
        camera.position.setX(0);
        camera.position.setY(0.5);

        // Lighting
        const ambientLight = new THREE.AmbientLight(AMBIENT_LIGHT_COLOR, AMBIENT_LIGHT_INTENSITY);
        scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(DIRECTIONAL_LIGHT_COLOR, DIRECTIONAL_LIGHT_INTENSITY);
        directionalLight.position.set(5, 5, 5);
        directionalLight.castShadow = true;
        scene.add(directionalLight);

        const pointLight1 = new THREE.PointLight(POINT_LIGHT_1_COLOR, POINT_LIGHT_1_INTENSITY);
        pointLight1.position.set(-3, 2, 3);
        scene.add(pointLight1);

        const pointLight2 = new THREE.PointLight(POINT_LIGHT_2_COLOR, POINT_LIGHT_2_INTENSITY);
        pointLight2.position.set(3, -2, 3);
        scene.add(pointLight2);

        // Load the skull model
        const loader = new GLTFLoader();

        // Load from public/models/SkullCopy.glb
        loader.load(
            '/models/SkullCopy.glb',

            // Success callback
            (gltf) => {
                const skull = gltf.scene;
                skullRef.current = skull;

                // Center and scale the model
                const box = new THREE.Box3().setFromObject(skull);
                const center = box.getCenter(new THREE.Vector3());
                const size = box.getSize(new THREE.Vector3());

                // Center the model
                skull.position.sub(center);

                // Scale to fit in view
                const maxDim = Math.max(size.x, size.y, size.z);
                const scale = SKULL_SCALE / maxDim;
                scaleRef.current = scale;
                skull.scale.setScalar(scale);

                // Set initial rotation
                skull.rotation.set(INITIAL_ROTATION_X, INITIAL_ROTATION_Y, INITIAL_ROTATION_Z);

                // Enable shadows
                skull.traverse((child) => {
                    if (child.isMesh) {
                        child.castShadow = true;
                        child.receiveShadow = true;

                        // Enhance materials
                        if (child.material) {
                            child.material.needsUpdate = true;
                        }
                    }
                });

                scene.add(skull);
                setLoading(false);
            },

            // Progress callback
            (progress) => {
                if (progress.total > 0) {
                    const percent = (progress.loaded / progress.total) * 100;
                    console.log(`Loading: ${percent.toFixed(2)}%`);
                }
            },

            // Error callback
            (error) => {
                console.error('Error loading model:', error);
                setError('Failed to load skull model. Check console for details.');
                setLoading(false);
            }
        );

        // Mouse tracking - relative to canvas
        const handleMouseMove = (event) => {
            const rect = canvas.getBoundingClientRect();
            let x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
            let y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

            // Apply inversions
            if (INVERT_HORIZONTAL) x = -x;
            if (INVERT_VERTICAL) y = -y;

            mousePos.current = { x, y };
        };

        canvas.addEventListener('mousemove', handleMouseMove);

        // Animation loop
        let animationId;
        const animate = () => {
            animationId = requestAnimationFrame(animate);

            if (skullRef.current) {
                const skull = skullRef.current;

                // Smooth rotation based on mouse position
                const targetRotationY = INITIAL_ROTATION_Y + (mousePos.current.x * MOUSE_SENSITIVITY_HORIZONTAL);
                const targetRotationX = INITIAL_ROTATION_X + (mousePos.current.y * MOUSE_SENSITIVITY_VERTICAL);

                // Interpolate to target rotation
                skull.rotation.y += (targetRotationY - skull.rotation.y) * TRACKING_DELAY;
                skull.rotation.x += (targetRotationX - skull.rotation.x) * TRACKING_DELAY;

                // Floating animation
                // skull.position.y = Math.sin(Date.now() * FLOATING_SPEED) * FLOATING_AMOUNT;

                // Breathing scale animation
                const breathe = 1 + Math.sin(Date.now() * BREATHING_SPEED) * BREATHING_AMOUNT;
                skull.scale.setScalar(scaleRef.current * breathe);
            }

            renderer.render(scene, camera);
        };

        animate();

        // Cleanup
        return () => {
            cancelAnimationFrame(animationId);
            canvas.removeEventListener('mousemove', handleMouseMove);
            scene.clear();
            renderer.dispose();
        };
    }, [INVERT_VERTICAL,INVERT_HORIZONTAL]);

    return (
        <div style={{ position: 'relative', width: CANVAS_WIDTH + 'px', height: CANVAS_HEIGHT + 'px' }}>
            {loading && (
                <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    color: 'white',
                    fontSize: '24px',
                    zIndex: 10
                }}>
                    Loading skull...
                </div>
            )}

            {error && (
                <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    color: 'red',
                    fontSize: '18px',
                    zIndex: 10,
                    textAlign: 'center',
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    padding: '20px',
                    borderRadius: '10px',
                    maxWidth: '400px'
                }}>
                    {error}
                </div>
            )}

            <canvas
                ref={canvasRef}
                id="canvas"
            />
        </div>
    );
}

export default SkullTracker;