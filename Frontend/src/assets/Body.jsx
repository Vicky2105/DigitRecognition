import { useRef, useState, useEffect } from 'react';
import './Body.css';

export default function Body() {
  const start="Draw to Predict";
  const [answer,setAnswer]=useState(start);
  const clearRef = useRef(null);

  // MAIN canvas ref
  const canvasRef = useRef(null);

  async function predict() {

    console.log("prediction");

    const canvas = canvasRef.current;

    if (!canvas) {
      console.log("Canvas not found");
      return;
    }

    // create 28x28 canvas
    const smallCanvas = document.createElement("canvas");

    smallCanvas.width = 28;
    smallCanvas.height = 28;

    const smallCtx = smallCanvas.getContext("2d");

    // resize image
    smallCtx.drawImage(canvas, 0, 0, 28, 28);

    // get pixels
    const imageData = smallCtx.getImageData(0, 0, 28, 28);

    const pixels = imageData.data;

    const normalizedPixels = [];

    for (let i = 0; i < pixels.length; i += 4) {

      const r = pixels[i];
      const g = pixels[i + 1];
      const b = pixels[i + 2];

      // grayscale
      const gray = (r + g + b) / 3;

      // normalize 0-1
      const normalized = gray / 255;

      normalizedPixels.push(normalized);
    }

    console.log(normalizedPixels);
    console.log("Shape:", normalizedPixels.length);
    const response =await fetch("http://127.0.0.1:5000/predict", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    image: normalizedPixels,
  }),
});

const data = await response.json();

setAnswer(data.prediction);
  }

  return (
    <div className='container'>

      <DigitCanvas
        clearRef={clearRef}
        canvasRef={canvasRef}
      />
      <div className='buttons'>

        <button
          type="button"
          className='clr'
          onClick={() => clearRef.current()}
        >
          Clear
        </button>

        <button
          type="button"
          className='pred'
          onClick={predict}
        >
          Predict
        </button>

      </div>
      <h1>Prediction:{answer}</h1>
    </div>
  );
}

function DigitCanvas({ clearRef, canvasRef }) {

  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {

    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.lineWidth = 18;
    ctx.lineCap = "round";
    ctx.strokeStyle = "white";

  }, []);

  const getMousePosition = (e) => {

    const canvas = canvasRef.current;

    const rect = canvas.getBoundingClientRect();

    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const startDrawing = (e) => {

    const canvas = canvasRef.current;

    const ctx = canvas.getContext("2d");

    const { x, y } = getMousePosition(e);

    ctx.beginPath();
    ctx.moveTo(x, y);

    setIsDrawing(true);
  };

  const draw = (e) => {

    if (!isDrawing) return;

    const canvas = canvasRef.current;

    const ctx = canvas.getContext("2d");

    const { x, y } = getMousePosition(e);

    ctx.lineTo(x, y);

    ctx.stroke();
  };

  const stopDrawing = () => {

    setIsDrawing(false);
  };

  const clearCanvas = () => {

    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setAnswer(start);
  };

  clearRef.current = clearCanvas;

  return (
    <canvas
      ref={canvasRef}
      width={400}
      height={400}
      className='canvas'
      onMouseDown={startDrawing}
      onMouseMove={draw}
      onMouseUp={stopDrawing}
      onMouseLeave={stopDrawing}
    />
  );
}