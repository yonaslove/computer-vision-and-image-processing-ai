from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
import cv2
import numpy as np
import io
from enum import Enum

app = FastAPI(title="CV Image Processor")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class FilterType(str, Enum):
    ORIGINAL = "original"
    GRAYSCALE = "grayscale"
    BLUR = "blur"
    EDGE = "edge"
    THRESHOLD = "threshold"
    INVERT = "invert"
    SEPIA = "sepia"

def apply_sepia(img):
    kernel = np.array([[0.272, 0.534, 0.131],
                       [0.349, 0.686, 0.168],
                       [0.393, 0.769, 0.189]])
    return cv2.transform(img, kernel)

@app.post("/process")
async def process_image(
    file: UploadFile = File(...),
    filter_type: FilterType = Form(FilterType.ORIGINAL),
    intensity: float = Form(1.0) # 0.0 to 10.0 generic intensity param
):
    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    if img is None:
        return {"error": "Invalid image"}

    # Processing Logic
    if filter_type == FilterType.GRAYSCALE:
        img = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    
    elif filter_type == FilterType.BLUR:
        ksize = int(intensity * 10)
        if ksize % 2 == 0: ksize += 1 # Must be odd
        ksize = max(1, ksize)
        img = cv2.GaussianBlur(img, (ksize, ksize), 0)
        
    elif filter_type == FilterType.EDGE:
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        img = cv2.Canny(gray, 100, 200)
        
    elif filter_type == FilterType.THRESHOLD:
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        _, img = cv2.threshold(gray, 127, 255, cv2.THRESH_BINARY)
        
    elif filter_type == FilterType.INVERT:
        img = cv2.bitwise_not(img)

    elif filter_type == FilterType.SEPIA:
        img = apply_sepia(img)

    # Encode back to image
    res, im_png = cv2.imencode(".png", img)
    return StreamingResponse(io.BytesIO(im_png.tobytes()), media_type="image/png")

@app.get("/")
def read_root():
    return {"message": "Computer Vision API Ready"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
