import React, { useState, useRef } from 'react';

function App() {
  const [originalImage, setOriginalImage] = useState(null);
  const [processedImage, setProcessedImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState('original');
  const [intensity, setIntensity] = useState(1.0);
  const fileInputRef = useRef(null);

  const filters = [
    { id: 'original', name: 'Original', icon: '🖼️' },
    { id: 'grayscale', name: 'Grayscale', icon: '🌑' },
    { id: 'blur', name: 'Blur', icon: '🌫️' },
    { id: 'edge', name: 'Edge Detect', icon: '✏️' },
    { id: 'threshold', name: 'Threshold', icon: '🌗' },
    { id: 'invert', name: 'Invert', icon: '🔄' },
    { id: 'sepia', name: 'Sepia', icon: '📜' },
  ];

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setOriginalImage(file);
      // Create local preview
      const objectUrl = URL.createObjectURL(file);
      setProcessedImage(objectUrl);
      setActiveFilter('original');
    }
  };

  const applyFilter = async (filterId, newIntensity = intensity) => {
    if (!originalImage) return;

    setActiveFilter(filterId);
    if (filterId === 'original') {
      setProcessedImage(URL.createObjectURL(originalImage));
      return;
    }

    setIsLoading(true);
    const formData = new FormData();
    formData.append('file', originalImage);
    formData.append('filter_type', filterId);
    formData.append('intensity', newIntensity);

    try {
      const response = await fetch('http://localhost:8000/process', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const imageBlob = await response.blob();
        const imageUrl = URL.createObjectURL(imageBlob);
        setProcessedImage(imageUrl);
      }
    } catch (error) {
      console.error("Error processing image:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleIntensityChange = (e) => {
    const val = parseFloat(e.target.value);
    setIntensity(val);
    applyFilter(activeFilter, val); // Re-apply with new intensity
  };

  return (
    <div className="app-container">
      <header className="navbar">
        <div className="logo">Vision<span>Forge</span></div>
        <div className="status">{isLoading ? 'Processing...' : 'Ready'}</div>
      </header>

      <main className="workspace">
        <aside className="sidebar">
          <h3>Tools</h3>
          <div className="filter-grid">
            {filters.map(filter => (
              <button
                key={filter.id}
                className={`filter-btn ${activeFilter === filter.id ? 'active' : ''}`}
                onClick={() => applyFilter(filter.id)}
              >
                <span className="icon">{filter.icon}</span>
                <span className="name">{filter.name}</span>
              </button>
            ))}
          </div>

          {(activeFilter === 'blur') && (
            <div className="control-panel">
              <label>Intensity: {intensity}</label>
              <input
                type="range"
                min="0.1"
                max="5.0"
                step="0.1"
                value={intensity}
                onChange={handleIntensityChange}
              />
            </div>
          )}

          <div className="upload-section">
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              ref={fileInputRef}
              hidden
            />
            <button className="btn-upload" onClick={() => fileInputRef.current.click()}>
              Upload New Image
            </button>
          </div>
        </aside>

        <section className="viewport">
          <div className="canvas-wrapper">
            {processedImage ? (
              <img src={processedImage} alt="Processed" className="main-image" />
            ) : (
              <div className="placeholder" onClick={() => fileInputRef.current.click()}>
                <p>Click to Upload an Image to Start</p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
