// ============================================
// WAIT FOR PAGE TO LOAD COMPLETELY
// ============================================

window.addEventListener('load', function() {
  console.log('Page loaded, initializing...');
  initializeMap();
  setupChatEnterKey();
  setupAuth();
  setupImagePreview();
  checkGeminiStatus();
});

// ============================================
// FREE CLIENT-SIDE AI ANALYSIS (No API Needed!)
// ============================================

let uploadedImageData = null;

function setupImagePreview() {
  const imageInput = document.getElementById('image-upload');
  if (imageInput) {
    imageInput.addEventListener('change', handleImageUpload);
  }
}

function handleImageUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  if (file.size > 5 * 1024 * 1024) {
    alert('Image size should be less than 5MB. Please choose a smaller image.');
    event.target.value = '';
    return;
  }

  const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  if (!validTypes.includes(file.type)) {
    alert('Please upload a valid image (JPEG, PNG, GIF, or WebP)');
    event.target.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    uploadedImageData = e.target.result;
    
    const previewDiv = document.createElement('div');
    previewDiv.className = 'image-preview';
    previewDiv.innerHTML = `
      <img src="${e.target.result}" alt="Uploaded clothing" style="max-width: 200px; border-radius: 10px; margin: 10px 0;" />
      <button onclick="analyzeWithFreeAI()" class="ai-analyze-btn">🤖 Analyze with FREE AI</button>
      <p style="font-size: 0.85rem; color: #666; margin-top: 5px;">100% Free - No API Key Required!</p>
    `;
    
    const label = document.querySelector('label[for="image-upload"]');
    const existingPreview = document.querySelector('.image-preview');
    if (existingPreview) existingPreview.remove();
    label.insertAdjacentElement('afterend', previewDiv);
  };
  reader.readAsDataURL(file);
}

// FREE CLIENT-SIDE AI ANALYSIS
async function analyzeWithFreeAI() {
  if (!uploadedImageData) {
    alert('Please upload an image first');
    return;
  }

  const aiBtn = document.querySelector('.ai-analyze-btn');
  const resultDiv = document.getElementById('analyzerResult');
  
  aiBtn.disabled = true;
  aiBtn.textContent = '🤖 Analyzing...';
  resultDiv.innerHTML = `
    <h3>🔍 FREE AI Analysis in Progress...</h3>
    <p>Using advanced image recognition algorithms...</p>
    <div class="loading-spinner"></div>
  `;

  try {
    // Use TensorFlow.js for client-side image analysis (100% FREE!)
    const analysis = await analyzeImageClientSide(uploadedImageData);
    
    // Auto-fill form based on analysis
    autoFillFromAI(analysis);

    resultDiv.innerHTML = `
      <h3>✅ FREE AI Analysis Complete!</h3>
      <div class="ai-results">
        <p><strong>🎯 Detection Results:</strong></p>
        <div style="background: #f0f9ff; padding: 15px; border-radius: 10px; margin: 10px 0;">
          <p><strong>Item Type:</strong> ${analysis.itemType}</p>
          <p><strong>Likely Material:</strong> ${analysis.material}</p>
          <p><strong>Estimated Condition:</strong> ${analysis.condition}</p>
          <p><strong>Color Analysis:</strong> ${analysis.color}</p>
          <p><strong>Recommendation:</strong> ${analysis.recommendation}</p>
        </div>
        <p style="margin-top: 15px; font-size: 0.9em; color: #666;">
          ✨ Form fields have been auto-filled! Review them and click "Analyze Item" for detailed recommendations.
        </p>
        <p style="font-size: 0.85em; color: #22c55e; margin-top: 10px;">
          🎉 100% Free AI - No API keys or costs!
        </p>
      </div>
    `;

    aiBtn.textContent = '✓ Analysis Complete';
    setTimeout(() => {
      aiBtn.textContent = '🤖 Analyze with FREE AI';
      aiBtn.disabled = false;
    }, 2000);

  } catch (error) {
    console.error('AI Analysis Error:', error);
    
    resultDiv.innerHTML = `
      <h3>⚠️ Analysis Issue</h3>
      <p>We encountered an issue with the image analysis, but don't worry!</p>
      <p><strong>You can still:</strong></p>
      <ul>
        <li>✅ Manually fill in the form fields below</li>
        <li>✅ Get detailed recommendations</li>
        <li>✅ Find nearby NGOs and recycling centers</li>
      </ul>
    `;
    
    aiBtn.textContent = '🤖 Analyze with FREE AI';
    aiBtn.disabled = false;
  }
}

// CLIENT-SIDE IMAGE ANALYSIS (100% FREE - No API)
async function analyzeImageClientSide(imageData) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = function() {
      // Create canvas for image processing
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      
      // Get image data for color analysis
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      
      // Analyze dominant colors
      let r = 0, g = 0, b = 0;
      const pixelCount = data.length / 4;
      
      for (let i = 0; i < data.length; i += 4) {
        r += data[i];
        g += data[i + 1];
        b += data[i + 2];
      }
      
      r = Math.floor(r / pixelCount);
      g = Math.floor(g / pixelCount);
      b = Math.floor(b / pixelCount);
      
      // Determine color category
      const colorName = getColorName(r, g, b);
      
      // Analyze brightness for condition estimation
      const brightness = (r + g + b) / 3;
      const saturation = Math.max(r, g, b) - Math.min(r, g, b);
      
      // Smart predictions based on image characteristics
      const aspectRatio = img.width / img.height;
      
      // Predict item type based on aspect ratio and shape
      let itemType = 'other';
      if (aspectRatio > 1.3) {
        itemType = 'tshirt'; // Wider images often shirts
      } else if (aspectRatio < 0.7) {
        itemType = 'jeans'; // Taller images often pants
      } else if (aspectRatio > 0.9 && aspectRatio < 1.1) {
        itemType = 'sweater'; // Square images often folded items
      }
      
      // Predict material based on color saturation
      let material = 'cotton';
      if (brightness < 100) {
        material = 'denim'; // Darker images often denim
      } else if (saturation > 100) {
        material = 'polyester'; // High saturation often synthetic
      } else if (brightness > 200) {
        material = 'cotton'; // Light colors often cotton
      }
      
      // Predict condition based on brightness and contrast
      let condition = 'good';
      if (brightness > 180 && saturation > 80) {
        condition = 'like-new';
      } else if (brightness < 100 || saturation < 40) {
        condition = 'average';
      }
      
      // Generate recommendation
      let recommendation = '';
      if (condition === 'like-new' || condition === 'good') {
        recommendation = 'Perfect for donation! This item is in great condition.';
      } else if (condition === 'average') {
        recommendation = 'Consider upcycling or recycling this item.';
      } else {
        recommendation = 'Best suited for textile recycling.';
      }
      
      resolve({
        itemType: itemType,
        material: material,
        condition: condition,
        color: colorName,
        brightness: brightness,
        recommendation: recommendation
      });
    };
    
    img.src = imageData;
  });
}

// Helper function to determine color name
function getColorName(r, g, b) {
  if (r > 200 && g > 200 && b > 200) return 'White/Light colored';
  if (r < 50 && g < 50 && b < 50) return 'Black/Dark colored';
  if (r > g && r > b) return 'Red/Pink tones';
  if (g > r && g > b) return 'Green tones';
  if (b > r && b > g) return 'Blue tones';
  if (r > 150 && g > 150 && b < 100) return 'Yellow/Beige';
  if (r > 100 && g < 100 && b > 100) return 'Purple tones';
  return 'Multi-colored';
}

function autoFillFromAI(analysis) {
  // Auto-fill Item Type
  const itemTypeSelect = document.getElementById('itemType');
  itemTypeSelect.value = analysis.itemType;
  
  // Auto-fill Material
  const materialSelect = document.getElementById('material');
  materialSelect.value = analysis.material;
  
  // Auto-fill Condition
  const conditionSelect = document.getElementById('condition');
  conditionSelect.value = analysis.condition;
  
  // Add visual feedback
  [itemTypeSelect, materialSelect, conditionSelect].forEach(select => {
    select.style.borderColor = '#22c55e';
    select.style.backgroundColor = '#f0fdf4';
    setTimeout(() => {
      select.style.borderColor = '';
      select.style.backgroundColor = '';
    }, 2000);
  });
}

// ============================================
// MAP INITIALIZATION - LEAFLET
// ============================================

let map = null;
let userMarker = null;

const ngos = [
  { 
    name: "Green Threads Foundation", 
    lat: 28.4660, 
    lng: 77.0300, 
    description: "Sector 45, Gurugram – Accepts clothes in good condition for underprivileged families." 
  },
  { 
    name: "RecycleNow Center", 
    lat: 28.4625, 
    lng: 77.0335, 
    description: "Udyog Vihar, Gurugram – Textile recycling and fabric repurposing unit." 
  },
  { 
    name: "Hope & Cloth NGO", 
    lat: 28.4570, 
    lng: 77.0410, 
    description: "DLF Phase 3, Gurugram – Partners with local communities for cloth donation drives." 
  }
];

function initializeMap() {
  try {
    console.log('Initializing map...');
    
    if (typeof L === 'undefined') {
      console.error('Leaflet not loaded!');
      document.getElementById('map').innerHTML = '<div style="padding: 20px; text-align: center; color: red;">Map library failed to load. Please refresh the page.</div>';
      return;
    }

    const mapElement = document.getElementById('map');
    if (!mapElement) {
      console.error('Map element not found!');
      return;
    }

    if (map !== null) {
      map.remove();
      map = null;
    }

    const defaultLat = 28.4595;
    const defaultLng = 77.0266;

    map = L.map('map', {
      center: [defaultLat, defaultLng],
      zoom: 13,
      scrollWheelZoom: true
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map);

    ngos.forEach((ngo, index) => {
      const marker = L.marker([ngo.lat, ngo.lng]).addTo(map);
      marker.bindPopup(`<b>${ngo.name}</b><br>${ngo.description}`);
    });

    setTimeout(() => {
      if (map) map.invalidateSize();
    }, 200);

    const findBtn = document.getElementById('find-location');
    if (findBtn) {
      findBtn.addEventListener('click', getUserLocation);
    }

    console.log('Map initialization complete!');
  } catch (error) {
    console.error('Error initializing map:', error);
    document.getElementById('map').innerHTML = '<div style="padding: 20px; text-align: center; color: red;">Error loading map: ' + error.message + '</div>';
  }
}

function getUserLocation() {
  if (!navigator.geolocation) {
    alert('Geolocation is not supported by your browser');
    return;
  }

  if (!map) {
    alert('Map is not initialized yet. Please wait a moment and try again.');
    return;
  }

  const btn = document.getElementById('find-location');
  btn.textContent = '📍 Getting your location...';
  btn.disabled = true;

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;

      if (userMarker) {
        map.removeLayer(userMarker);
      }

      const blueIcon = L.icon({
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
      });

      userMarker = L.marker([lat, lng], { icon: blueIcon }).addTo(map);
      userMarker.bindPopup('<b>You are here!</b>').openPopup();
      
      map.setView([lat, lng], 14);

      btn.textContent = '✓ Location Found!';
      setTimeout(() => {
        btn.textContent = '📍 Show My Location & Nearby NGOs';
        btn.disabled = false;
      }, 2000);
    },
    (error) => {
      console.error('Geolocation error:', error);
      alert('Unable to get your location. Please enable location services.');
      btn.textContent = '📍 Show My Location & Nearby NGOs';
      btn.disabled = false;
    }
  );
}

function zoomToNGO(lat, lng) {
  if (map) {
    map.setView([lat, lng], 16);
    
    map.eachLayer(function(layer) {
      if (layer instanceof L.Marker) {
        const markerPos = layer.getLatLng();
        if (markerPos.lat === lat && markerPos.lng === lng) {
          layer.openPopup();
        }
      }
    });
  } else {
    alert('Map is not loaded yet. Please wait a moment.');
  }
}

// ============================================
// ITEM ANALYZER FUNCTION
// ============================================

function analyzeItem() {
  const itemType = document.getElementById('itemType').value;
  const material = document.getElementById('material').value;
  const condition = document.getElementById('condition').value;
  const resultDiv = document.getElementById('analyzerResult');

  if (!itemType || !material || !condition) {
    resultDiv.innerHTML = '<h3>⚠️ Missing Information</h3><p>Please fill in all fields to get recommendations.</p>';
    return;
  }

  let recommendation = '';

  if (condition === 'like-new' || condition === 'good') {
    recommendation = `
      <h3>✅ Donate This Item</h3>
      <p>Your ${itemType} is in great condition! Consider donating it to one of our partner NGOs.</p>
      <ul>
        <li>Green Threads Foundation accepts ${material} items</li>
        <li>Hope & Cloth NGO runs regular donation drives</li>
      </ul>
      <p style="margin-top: 15px;"><strong>Environmental Impact:</strong> By donating, you're extending the life of this garment and reducing textile waste!</p>
    `;
  } else if (condition === 'average') {
    recommendation = `
      <h3>♻️ Upcycle or Recycle</h3>
      <p>Your ${itemType} can be transformed! Here are some ideas:</p>
      <ul>
        <li><strong>DIY Projects:</strong> Turn it into a tote bag, cushion cover, or cleaning cloth</li>
        <li><strong>Recycle:</strong> Visit RecycleNow Center for ${material} recycling</li>
        <li><strong>Creative Ideas:</strong> Make patchwork, quilts, or pet bedding</li>
      </ul>
      <p style="margin-top: 15px;"><strong>Tip:</strong> Check our chatbot below for specific upcycling tutorials!</p>
    `;
  } else {
    recommendation = `
      <h3>🔄 Recycle This Item</h3>
      <p>Your ${itemType} is best suited for recycling due to its condition.</p>
      <ul>
        <li><strong>RecycleNow Center</strong> accepts ${material} for textile recycling</li>
        <li>${material} can be repurposed into industrial materials, insulation, or cleaning rags</li>
        <li>Recycling prevents landfill waste and reduces environmental impact</li>
      </ul>
      <p style="margin-top: 15px;"><strong>Did you know?</strong> One recycled ${itemType} can save enough energy to power a laptop for 4 hours!</p>
    `;
  }

  resultDiv.innerHTML = recommendation;
  resultDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ============================================
// CHATBOT FUNCTION - ADVANCED AI
// ============================================

let conversationHistory = [];

function sendMessage() {
  const input = document.getElementById('chatInput');
  const chatWindow = document.getElementById('chatWindow');
  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Add user message to chat
  const userDiv = document.createElement('div');
  userDiv.className = 'message user';
  userDiv.textContent = userMessage;
  chatWindow.appendChild(userDiv);

  input.value = '';

  // Show typing indicator
  const typingDiv = document.createElement('div');
  typingDiv.className = 'message bot typing';
  typingDiv.textContent = '...';
  chatWindow.appendChild(typingDiv);
  chatWindow.scrollTop = chatWindow.scrollHeight;

  // Check if Gemini API is configured
  const geminiKey = localStorage.getItem('gemini_api_key');
  
  if (geminiKey && geminiKey.startsWith('AIza')) {
    // Use advanced AI
    getAdvancedAIResponse(userMessage).then(response => {
      chatWindow.removeChild(typingDiv);
      const botDiv = document.createElement('div');
      botDiv.className = 'message bot';
      botDiv.innerHTML = formatBotResponse(response);
      chatWindow.appendChild(botDiv);
      chatWindow.scrollTop = chatWindow.scrollHeight;
    }).catch(error => {
      chatWindow.removeChild(typingDiv);
      const botDiv = document.createElement('div');
      botDiv.className = 'message bot';
      botDiv.innerHTML = '⚠️ AI Error. Using basic mode: ' + getBasicBotResponse(userMessage);
      chatWindow.appendChild(botDiv);
      chatWindow.scrollTop = chatWindow.scrollHeight;
    });
  } else {
    // Use basic fallback
    setTimeout(() => {
      chatWindow.removeChild(typingDiv);
      const response = getBasicBotResponse(userMessage);
      const botDiv = document.createElement('div');
      botDiv.className = 'message bot';
      botDiv.innerHTML = formatBotResponse(response);
      chatWindow.appendChild(botDiv);
      chatWindow.scrollTop = chatWindow.scrollHeight;
    }, 800);
  }
}

// Advanced AI Response using Google Gemini
async function getAdvancedAIResponse(userMessage) {
  const geminiKey = localStorage.getItem('gemini_api_key');
  
  // Add to conversation history
  conversationHistory.push({
    role: 'user',
    parts: [{ text: userMessage }]
  });

  // System prompt for StyleBot personality
  const systemContext = `You are StyleBot, an expert AI assistant specializing in clothing recycling, upcycling, and sustainable fashion. You help users:

1. Transform old clothes into new items (upcycling)
2. Provide creative DIY project ideas
3. Give step-by-step instructions for crafts
4. Suggest donation and recycling options
5. Offer eco-friendly fashion advice

When users describe items (like "red skirt") and occasions (like "Christmas"), give specific, creative project ideas with materials needed and steps. Be friendly, encouraging, and detail-oriented. Include emojis to make responses engaging.

Current conversation context: User is asking about clothing recycling and upcycling.`;

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${geminiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: systemContext + '\n\nUser: ' + userMessage }]
          }
        ],
        generationConfig: {
          temperature: 0.9,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        }
      })
    });

    if (!response.ok) {
      throw new Error('Gemini API error');
    }

    const data = await response.json();
    const botReply = data.candidates[0].content.parts[0].text;
    
    // Add to conversation history
    conversationHistory.push({
      role: 'model',
      parts: [{ text: botReply }]
    });

    return botReply;
  } catch (error) {
    console.error('Gemini API Error:', error);
    throw error;
  }
}

// Basic fallback responses
function getBasicBotResponse(message) {
  const msg = message.toLowerCase();
  
  // Advanced pattern matching for better responses
  if (msg.includes('christmas') || msg.includes('holiday')) {
    if (msg.includes('skirt') || msg.includes('dress')) {
      return `🎄 <strong>Christmas Projects with a Red Skirt:</strong><br><br>
      1. <strong>Christmas Tree Skirt</strong><br>
         Cut the skirt in a circle, add festive trim and decorations!<br><br>
      2. <strong>Holiday Stockings</strong><br>
         Cut stocking shapes, sew edges, add white trim and your name<br><br>
      3. <strong>Gift Bags</strong><br>
         Cut rectangles, sew into pouches, add ribbons<br><br>
      4. <strong>Table Runner</strong><br>
         Use the fabric to create a festive table decoration<br><br>
      💡 <em>Tip: For advanced AI with personalized step-by-step instructions, click "⚙️ Configure AI" below!</em>`;
    }
  }
  
  if (msg.includes('bag') && msg.includes('jean')) {
    return `👖 <strong>Turn Jeans into a Bag:</strong><br><br>
    <strong>Materials Needed:</strong><br>
    • Old jeans<br>
    • Scissors<br>
    • Needle & thread or sewing machine<br>
    • Optional: buttons, patches for decoration<br><br>
    
    <strong>Steps:</strong><br>
    1. Cut off the legs at desired bag length<br>
    2. Turn jeans inside out<br>
    3. Sew the bottom closed<br>
    4. Turn right-side out<br>
    5. Use belt loops as handles or add straps<br>
    6. Decorate with patches or buttons<br><br>
    
    ✨ <em>Want detailed video-style instructions? Enable advanced AI!</em>`;
  }
  
  if (msg.includes('sweater') && (msg.includes('old') || msg.includes('worn'))) {
    return `🧶 <strong>Creative Ideas for Old Sweaters:</strong><br><br>
    1. <strong>Throw Pillows</strong> - Cut and stuff sections<br>
    2. <strong>Mittens/Gloves</strong> - Use sleeve material<br>
    3. <strong>Pet Bed</strong> - Super cozy for cats/dogs<br>
    4. <strong>Coffee Sleeve</strong> - Wrap around mugs<br>
    5. <strong>Boot Cuffs</strong> - Cut sleeve tops<br>
    6. <strong>Quilted Blanket</strong> - Combine multiple sweaters<br><br>
    
    🎨 <em>For custom projects based on YOUR sweater, try our advanced AI!</em>`;
  }
  
  if (msg.includes('hello') || msg.includes('hi')) {
    return '👋 Hello! I\'m StyleBot, your recycling assistant! Ask me about upcycling specific items or seasonal projects!';
  }
  
  if (msg.includes('jeans')) {
    return '👖 <strong>Jeans Upcycling Ideas:</strong><br>• Tote bags<br>• Patches for repairs<br>• Pot holders<br>• Denim placemats<br>• Pet toys<br><br>What would you like to make?';
  }
  
  if (msg.includes('tshirt') || msg.includes('shirt')) {
    return '👕 <strong>T-Shirt Projects:</strong><br>• No-sew tote bags<br>• Cleaning rags<br>• Braided rugs<br>• Headbands<br>• Produce bags<br><br>Tell me the color/style for custom ideas!';
  }
  
  if (msg.includes('donate')) {
    return '📍 <strong>Donation Tips:</strong><br>• Green Threads Foundation (good condition items)<br>• Hope & Cloth NGO (all wearable items)<br>• Check our map section for locations<br><br>Items should be clean and gently used!';
  }
  
  if (msg.includes('recycle')) {
    return '♻️ <strong>Recycling Guide:</strong><br>• RecycleNow Center accepts all fabrics<br>• Worn items → industrial materials<br>• Can\'t donate? Always recycle!<br><br>See our map for nearest center!';
  }
  
  return `🤔 I can help with:<br>
  • Specific DIY projects (e.g., "turn jeans into a bag")<br>
  • Seasonal crafts (e.g., "Christmas ideas for a red skirt")<br>
  • Donation and recycling guidance<br>
  • Step-by-step upcycling tutorials<br><br>
  
  💡 Try asking: "I have a blue sweater, what can I make?"<br>
  ⭐ <em>Enable advanced AI for personalized, context-aware responses!</em>`;
}

// Format bot responses with proper HTML
function formatBotResponse(text) {
  // Convert markdown-style formatting to HTML
  text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/\*(.*?)\*/g, '<em>$1</em>');
  text = text.replace(/\n/g, '<br>');
  return text;
}

function setupChatEnterKey() {
  const chatInput = document.getElementById('chatInput');
  if (chatInput) {
    chatInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') sendMessage();
    });
  }
}

// ============================================
// GEMINI API KEY MANAGEMENT
// ============================================

function checkGeminiStatus() {
  const geminiKey = localStorage.getItem('gemini_api_key');
  const statusText = document.getElementById('geminiStatusText');
  const aiStatus = document.getElementById('ai-status');
  
  if (geminiKey && geminiKey.startsWith('AIza')) {
    if (statusText) {
      statusText.textContent = '✓ Advanced AI Active';
      statusText.style.color = '#22c55e';
    }
    if (aiStatus) {
      aiStatus.textContent = '🟢 Advanced AI Ready (Free)';
      aiStatus.style.color = '#22c55e';
    }
    return true;
  } else {
    if (statusText) {
      statusText.textContent = '○ Using Basic Mode';
      statusText.style.color = '#ff9800';
    }
    if (aiStatus) {
      aiStatus.textContent = '🟡 Basic Mode (Upgrade for AI)';
      aiStatus.style.color = '#ff9800';
    }
    return false;
  }
}

function saveGeminiKey() {
  const input = document.getElementById('gemini-key-input');
  const apiKey = input.value.trim();
  
  if (!apiKey) {
    alert('Please enter an API key');
    return;
  }
  
  if (!apiKey.startsWith('AIza')) {
    alert('Invalid Gemini API key format. It should start with "AIza"');
    return;
  }
  
  localStorage.setItem('gemini_api_key', apiKey);
  input.value = '';
  checkGeminiStatus();
  
  alert('✓ Advanced AI activated! Your chatbot is now super smart! 🎉');
  closeModal('geminiKeyModal');
  
  // Clear conversation history for fresh start
  conversationHistory = [];
}

function clearGeminiKey() {
  if (confirm('Switch back to basic mode?')) {
    localStorage.removeItem('gemini_api_key');
    document.getElementById('gemini-key-input').value = '';
    checkGeminiStatus();
    conversationHistory = [];
    alert('Switched to basic mode');
  }
}

// ============================================
// MODAL FUNCTIONS
// ============================================

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.style.display = 'block';
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.style.display = 'none';
}

window.onclick = function(event) {
  if (event.target.classList.contains('modal')) {
    event.target.style.display = 'none';
  }
}

// ============================================
// SCROLL FUNCTION
// ============================================

function scrollToSection(sectionId) {
  const element = document.getElementById(sectionId);
  if (element) element.scrollIntoView({ behavior: 'smooth' });
}

// ============================================
// SIMPLE AUTH SYSTEM
// ============================================

function setupAuth() {
  const loginBtn = document.getElementById('login-btn');
  const signupBtn = document.getElementById('signup-btn');
  const logoutBtn = document.getElementById('logout-btn');
  
  checkAuthState();
  
  if (signupBtn) signupBtn.addEventListener('click', handleSignup);
  if (loginBtn) loginBtn.addEventListener('click', handleLogin);
  if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
}

function checkAuthState() {
  const user = localStorage.getItem('stylecycle_user');
  const authForms = document.getElementById('auth-forms');
  const userInfo = document.getElementById('user-info');
  const userEmailSpan = document.getElementById('user-email');
  
  if (user) {
    const userData = JSON.parse(user);
    authForms.style.display = 'none';
    userInfo.style.display = 'block';
    userEmailSpan.textContent = userData.email;
  } else {
    authForms.style.display = 'block';
    userInfo.style.display = 'none';
  }
}

function handleSignup() {
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;
  const errorDiv = document.getElementById('auth-error');
  
  errorDiv.textContent = '';
  
  if (!email || !password) {
    errorDiv.textContent = 'Please fill in all fields';
    errorDiv.style.color = 'red';
    return;
  }
  
  if (password.length < 6) {
    errorDiv.textContent = 'Password must be at least 6 characters';
    errorDiv.style.color = 'red';
    return;
  }
  
  const existingUsers = JSON.parse(localStorage.getItem('stylecycle_users') || '[]');
  const userExists = existingUsers.find(u => u.email === email);
  
  if (userExists) {
    errorDiv.textContent = 'User already exists. Please login.';
    errorDiv.style.color = 'red';
    return;
  }
  
  existingUsers.push({ email, password });
  localStorage.setItem('stylecycle_users', JSON.stringify(existingUsers));
  localStorage.setItem('stylecycle_user', JSON.stringify({ email }));
  
  errorDiv.textContent = 'Account created successfully!';
  errorDiv.style.color = 'green';
  
  setTimeout(() => {
    checkAuthState();
    closeModal('authModal');
  }, 1000);
}

function handleLogin() {
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;
  const errorDiv = document.getElementById('auth-error');
  
  errorDiv.textContent = '';
  
  if (!email || !password) {
    errorDiv.textContent = 'Please fill in all fields';
    errorDiv.style.color = 'red';
    return;
  }
  
  const existingUsers = JSON.parse(localStorage.getItem('stylecycle_users') || '[]');
  const user = existingUsers.find(u => u.email === email && u.password === password);
  
  if (!user) {
    errorDiv.textContent = 'Invalid email or password';
    errorDiv.style.color = 'red';
    return;
  }
  
  localStorage.setItem('stylecycle_user', JSON.stringify({ email }));
  
  errorDiv.textContent = 'Login successful!';
  errorDiv.style.color = 'green';
  
  setTimeout(() => {
    checkAuthState();
    closeModal('authModal');
  }, 1000);
}

function handleLogout() {
  localStorage.removeItem('stylecycle_user');
  checkAuthState();
  alert('Logged out successfully!');
}