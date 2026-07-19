export class PoseTracker {
    constructor(videoElement, onPoseUpdate) {
        this.videoElement = videoElement;
        this.onPoseUpdate = onPoseUpdate;
        
        this.pose = new Pose({locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`;
        }});
        
        this.pose.setOptions({
            modelComplexity: 1,
            smoothLandmarks: true,
            enableSegmentation: false,
            smoothSegmentation: false,
            minDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5
        });
        
        this.pose.onResults(this.onResults.bind(this));
        
        this.camera = new Camera(this.videoElement, {
            onFrame: async () => {
                await this.pose.send({image: this.videoElement});
            },
            width: 1280,
            height: 720
        });
    }

    start() {
        this.camera.start();
    }

    onResults(results) {
        if (!results.poseLandmarks) {
            this.onPoseUpdate(null);
            return;
        }

        // Left shoulder is 11, Right shoulder is 12
        const leftShoulder = results.poseLandmarks[11];
        const rightShoulder = results.poseLandmarks[12];

        // Calculate Anchor Midpoint explicitly between Left (11) and Right (12)
        const midX = (leftShoulder.x + rightShoulder.x) / 2;
        const midY = (leftShoulder.y + rightShoulder.y) / 2;
        const midZ = (leftShoulder.z + rightShoulder.z) / 2;

        // Euclidean pixel-relative width in normalized coordinates
        const dx = leftShoulder.x - rightShoulder.x;
        const dy = leftShoulder.y - rightShoulder.y;
        
        // This relative distance naturally scales down as user steps away
        const distance = Math.sqrt(dx*dx + dy*dy);
        
        // Tilt angle
        const angle = Math.atan2(dy, dx);

        this.onPoseUpdate({
            midX,
            midY,
            midZ,
            distance,
            angle,
            rawLeft: leftShoulder,
            rawRight: rightShoulder
        });
    }
}
