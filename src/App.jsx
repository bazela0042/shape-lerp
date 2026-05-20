import { useEffect, useRef } from "react";
import p5 from "p5";
import "./App.css";

function App() {
  const canvasRef = useRef(null);
  const p5Instance = useRef(null);

  useEffect(() => {
    // Remove old canvas if React remounts component
    if (canvasRef.current) {
      canvasRef.current.innerHTML = "";
    }

    let shapeA = [];
    let shapeB = [];

    let drawingA = true;
    let animating = false;

    let t = 0;
    let speed = 0.01;

    const drawShape = (p, points) => {
      if (points.length === 0) return;

      p.stroke(0);
      p.strokeWeight(2);
      p.noFill();

      p.beginShape();

      points.forEach((pt) => {
        p.vertex(pt.x, pt.y);
      });

      p.endShape();
    };

    const sketch = (p) => {
      p.setup = () => {
        p.createCanvas(900, 500);
        p.textSize(16);
      };

      p.draw = () => {
        p.background(245);

        // Instructions
        p.fill(0);
        p.noStroke();

        p.text("Draw Shape A", 20, 30);
        p.text("Press SPACE → Draw Shape B", 20, 55);
        p.text("Press A → Animate", 20, 80);

        // Draw original shapes
        drawShape(p, shapeA);
        drawShape(p, shapeB);

        // Animate interpolation
        if (animating && shapeA.length === shapeB.length) {
          p.stroke(20);
          p.strokeWeight(4);
          p.noFill();

          p.beginShape();

          for (let i = 0; i < shapeA.length; i++) {
            const x = p.lerp(shapeA[i].x, shapeB[i].x, t);
            const y = p.lerp(shapeA[i].y, shapeB[i].y, t);

            p.vertex(x, y);
          }

          p.endShape();

          t += speed;

          // Reverse animation
          if (t >= 1 || t <= 0) {
            speed *= -1;
          }
        }
      };

      p.mousePressed = () => {
        if (animating) return;

        const point = {
          x: p.mouseX,
          y: p.mouseY,
        };

        if (drawingA) {
          shapeA.push(point);
        } else if (shapeB.length < shapeA.length) {
          shapeB.push(point);
        }
      };

      p.keyPressed = (event) => {
        // Prevent page scroll on SPACE
        if (p.key === " ") {
          event.preventDefault();
        }

        // Switch to shape B
        if (p.key === " " && shapeA.length > 2) {
          drawingA = false;
        }

        // Toggle animation
        if (p.key === "a" || p.key === "A") {
          if (shapeA.length === shapeB.length) {
            animating = !animating;
          }
        }
      };
    };

    // Create p5 instance
    p5Instance.current = new p5(sketch, canvasRef.current);

    // Cleanup
    return () => {
      if (p5Instance.current) {
        p5Instance.current.remove();
        p5Instance.current = null;
      }
    };
  }, []);

  return (
    <div className="app">
      <h1>Shape Interpolation</h1>

      <div ref={canvasRef}></div>

      <p className="text">
        Draw Shape A → Press SPACE → Draw Shape B → Press A to Animate
      </p>
    </div>
  );
}

export default App;