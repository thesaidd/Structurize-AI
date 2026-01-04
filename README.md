# Structurize AI 📊

**Structurize AI** is an intelligent data engineering tool designed to convert unstructured text, messy logs, and conversational data into clean, normalized, and structured JSON datasets. 

Powered by **Google Gemini 2.5 Flash** (and Gemini 3 models), this application serves as an AI-driven Data Analyst that can process text, images, and audio to extract meaningful insights and schemas.

![Project Status](https://img.shields.io/badge/Status-Active-success)
![License](https://img.shields.io/badge/License-MIT-blue)
![Tech](https://img.shields.io/badge/Tech-React%20%7C%20Gemini%20API%20%7C%20Tailwind-blueviolet)

## 🚀 Features

*   **Unstructured to Structured:** Converts raw text, emails, and logs into normalized JSON/CSV.
*   **Multimodal Input:**
    *   📝 **Text:** Paste messy data directly.
    *   📷 **Vision:** Extract data from images (invoices, receipts, documents).
    *   🎙️ **Audio:** Transcribe and extract data from voice notes and recordings.
*   **Multilingual Support:** Full interface and analysis support for **English, Turkish, German, Arabic, and Chinese**.
*   **Search Grounding:** Verifies data using Google Search to reduce hallucinations and provide sources.
*   **Data Visualization:** Automatically generates charts based on extracted numeric data.
*   **Export Options:** Download results as `.json` or `.csv`.
*   **Schema Inference:** Automatically detects the best column headers for your data.

## 🛠️ Tech Stack

*   **Frontend:** React 19, TypeScript
*   **Styling:** Tailwind CSS
*   **AI Model:** Google Gemini API (`gemini-3-flash-preview`, `gemini-2.5-flash`)
*   **Visualization:** Recharts
*   **Icons:** Lucide React

## 📦 Installation & Setup

Follow these steps to run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/structurize-ai.git
cd structurize-ai
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
```

### 3. Configure API Key

You need a Google Gemini API key to run this application.

1.  Get your API key from [Google AI Studio](https://aistudio.google.com/).
2.  Create a `.env` file in the root directory.
3.  Add your key:

```env
API_KEY=your_actual_api_key_here
```

*Note: Ensure your bundler (Vite/Webpack) is configured to expose this environment variable if running purely client-side, or use a backend proxy for security in production.*

### 4. Run the Application

```bash
npm start
# or
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

## 📖 Usage

1.  **Select Language:** Choose your preferred language from the top right corner.
2.  **Input Data:**
    *   Paste text into the text area.
    *   Or upload an image/audio file.
    *   (Optional) Click "Load Text Sample" / "Örnek Metin Yükle" to test quickly.
3.  **Provide Hint (Optional):** Tell the AI what specific fields you want (e.g., "Extract Invoice Date and Total").
4.  **Process:** Click "Structurize Data".
5.  **Analyze:**
    *   View the **Table** for a spreadsheet-like view.
    *   Check **Visualize** for auto-generated charts.
    *   Inspect **JSON** for the raw data structure.
6.  **Export:** Download your cleaned data.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1.  Fork the project
2.  Create your feature branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

> **Note:** This project uses the Google Gemini API. Usage costs may apply depending on your API tier.
