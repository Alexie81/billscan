import * as ort from "onnxruntime-node";

const tensor = new ort.Tensor(
    "float32",
    new Float32Array([10, 20, 30, 40]),
    [2, 2]
);

console.log("ONNX Runtime loaded successfully!");
console.log(tensor.data);
console.log(tensor.dims);