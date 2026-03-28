import { useEffect, useRef } from "react";
import "./App.css";
import p5 from "p5";

function App() {
  const canvasRef = useRef(null);
  const p5Instance = useRef(null);

  useEffect(() => {
    let shapeA = [];
    let shapeB = [];
    let drawingA = true;
    let animating = false;
    let t = 0;
    let speed = 0.01;

    const sketch = (p) => {
      p.setup = () => {
        const canvas = p.createCanvas(900, 500);
        canvas.parent(canvasRef.current);
        p.textSize(16);
      };

      p.draw = () => {
        p.background(245);

        p.fill(0);
        p.noStroke();
        p.text("Draw Shape A (click)", 20, 30);
        p.text("Press SPACE → Shape B", 20, 50);
        p.text("Press A → Animate", 20, 70);

        drawShape(p, shapeA);
        drawShape(p, shapeB);

        if (animating && shapeA.length === shapeB.length) {
          p.noFill();
          p.stroke(0);
          p.strokeWeight(4);

          p.beginShape();
          for (let i = 0; i < shapeA.length; i++) {
            let x = p.lerp(shapeA[i].x, shapeB[i].x, t);
            let y = p.lerp(shapeA[i].y, shapeB[i].y, t);
            p.vertex(x, y);
          }
          p.endShape();

          t += speed;
          if (t > 1 || t < 0) speed *= -1;
        }
      };

      p.mousePressed = () => {
        if (animating) return;

        let pt = { x: p.mouseX, y: p.mouseY };

        if (drawingA) {
          shapeA.push(pt);
        } else if (shapeB.length < shapeA.length) {
          shapeB.push(pt);
        }
      };

      p.keyPressed = (event) => {
        if (p.key === " ") {
          event.preventDefault();
        }

        if (p.key === " " && shapeA.length > 2) {
          drawingA = false;
        }

        //  press A to animate
        if (p.key === "a" || p.key === "A") {
          if (shapeA.length === shapeB.length) {
            animating = !animating;
          }
        }
      };
    };

    function drawShape(p, arr) {
      p.stroke(0);
      p.strokeWeight(2);
      p.noFill();
      p.beginShape();
      arr.forEach((pt) => p.vertex(pt.x, pt.y));
      p.endShape();
    }

    if (!p5Instance.current) {
      p5Instance.current = new p5(sketch);
    }

    return () => {
      if (p5Instance.current) {
        p5Instance.current.remove();
        p5Instance.current = null;
      }
    };
  }, []);

  return (
    <div className="app">
      <h2>Shape Interpolation</h2>

      <div ref={canvasRef}></div>

      <p className="text">
        Draw shape A → SPACE → draw shape B → press A to animate
      </p>
    </div>
  );
}

export default App;