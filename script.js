document.addEventListener('DOMContentLoaded', function() {
  const loadButton = document.getElementById('load-button');
  const driveLinkInput = document.getElementById('drive-link');
  const fileListDiv = document.getElementById('file-list');

  loadButton.addEventListener('click', function() {
    const driveLink = driveLinkInput.value;
    if (driveLink) {
      loadFileContents(driveLink);
    } else {
      fileListDiv.innerHTML = '<p style="text-align:center;">Please enter a valid Google Drive link.</p>';
    }
  });

  async function loadFileContents(driveLink) {
    fileListDiv.innerHTML = '<p style="text-align:center;">Loading...</p>';

    try {
      if (isValidUrl(driveLink)) {
        embedWebsite(driveLink);
      } else {
        const fileId = extractFileId(driveLink);
        if (!fileId) {
          fileListDiv.innerHTML = '<p style="text-align:center;">Invalid Google Drive link format.</p>';
          return;
        }

        // Use a Google API key to fetch file metadata (replace with your actual API key).
        const apiKey = 'YOUR_API_KEY'; // Replace with your actual API key
        const apiUrl = `https://www.googleapis.com/drive/v3/files/${fileId}?key=${apiKey}&fields=name,mimeType,size,modifiedTime,webViewLink,exportLinks`;

        const response = await fetch(apiUrl);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        displayFileDetails(data);

        // Embed the file
        embedFile(data);
      }
    } catch (error) {
      console.error('Error fetching file:', error);
      fileListDiv.innerHTML = '<p style="text-align:center;">Failed to load file.  Check the console for details, and ensure you have configured an API key.</p>';
    }
  }

  function isValidUrl(string) {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  }

  function embedWebsite(url) {
    fileListDiv.innerHTML = `
      <div class="file-embed">
        <h3>Live Website:</h3>
        <iframe src="${url}" width="100%" height="100%" style="min-height: 600px;" allowfullscreen sandbox="allow-scripts allow-same-origin allow-popups allow-forms"></iframe>
      </div>
    `;
  }

  function extractFileId(driveLink) {
    // This regex tries to extract the file ID from various Google Drive link formats.
    const regex = /[-\w]{25,}(?!.*[-\w]{25,})/;
    const match = driveLink.match(regex);
    return match ? match[0] : null;
  }

  function displayFileDetails(file) {
    fileListDiv.innerHTML = `
      <div class="file-details">
        <h3>File Details:</h3>
        <p><strong>Name:</strong> ${file.name}</p>
        <p><strong>MIME Type:</strong> ${file.mimeType}</p>
        <p><strong>Size:</strong> ${formatBytes(file.size)}</p>
        <p><strong>Modified Time:</strong> ${new Date(file.modifiedTime).toLocaleString()}</p>
      </div>
    `;
  }

  function embedFile(file) {
    let embedCode = '';

    if (file.webViewLink) {
      embedCode = `<iframe src="${file.webViewLink}" width="100%" height="100%" style="min-height: 600px;" allowfullscreen sandbox="allow-scripts allow-same-origin allow-popups allow-forms"></iframe>`;
    } else {
      embedCode = `<p>No preview available for this file type.</p>`;
    }

    fileListDiv.innerHTML += `
      <div class="file-embed">
        <h3>File Preview:</h3>
        ${embedCode}
      </div>
    `;
  }

  function formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }

  function escapeHtml(string) {
    const pre = document.createElement('pre');
    const text = document.createTextNode(string);
    pre.appendChild(text);
    return pre.innerHTML;
  }
});