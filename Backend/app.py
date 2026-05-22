from flask import Flask, request, jsonify
from flask_cors import CORS

import torch
import numpy as np

from model import CNN

app = Flask(__name__)

CORS(app)

# load model
model = CNN()

model.load_state_dict(
    torch.load("model.pth", map_location=torch.device("cpu"))
)

model.eval()


@app.route("/predict", methods=["POST"])
def predict():

    data = request.get_json()

    image = data["image"]

    # convert to tensor
    image = np.array(image, dtype=np.float32)

    # shape: 784 -> 1x1x28x28
    image = image.reshape(1, 1, 28, 28)

    tensor = torch.tensor(image)

    with torch.no_grad():

        output = model(tensor)

        prediction = torch.argmax(output, dim=1).item()

    return jsonify({
        "prediction": prediction
    })


if __name__ == "__main__":
    app.run(debug=True)