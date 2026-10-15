export interface GoogleDriveFile {
  id: string;
  name: string;
  mimeType: string;
  iconLink?: string;
  webViewLink?: string;
  webContentLink?: string;
  thumbnailLink?: string;
  size?: string;
  modifiedTime?: string;
  owners?: Array<{ displayName: string; emailAddress: string; photoLink?: string }>;
}

export class GoogleDriveApiError extends Error {
  public status: number;
  public isAuthError: boolean;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'GoogleDriveApiError';
    this.status = status;
    this.isAuthError = status === 401 || status === 403;
  }
}

// Ensure gapi picker script is loaded
export function loadGooglePickerApi(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') return reject(new Error('Window not available'));
    
    const checkGapi = () => {
      const gapi = (window as any).gapi;
      if (gapi && gapi.load) {
        gapi.load('picker', {
          callback: () => resolve(),
          onerror: () => reject(new Error('Failed to load Google Picker API script')),
        });
      } else {
        setTimeout(checkGapi, 150);
      }
    };

    if ((window as any).google?.picker) {
      resolve();
    } else {
      checkGapi();
    }
  });
}

// Show Google Picker dialog
export function showGoogleDrivePicker({
  accessToken,
  onPicked,
  onCancel,
}: {
  accessToken: string;
  onPicked: (file: GoogleDriveFile) => void;
  onCancel?: () => void;
}) {
  const g = (window as any).google;
  if (!g?.picker) {
    throw new Error('Google Picker library is not ready. Please try again.');
  }

  const pickerOrigin =
    window.location.ancestorOrigins &&
    window.location.ancestorOrigins.length > 0
      ? window.location.ancestorOrigins[window.location.ancestorOrigins.length - 1]
      : window.location.origin;

  const docsView = new g.picker.DocsView();
  docsView.setIncludeFolders(true);

  const uploadView = new g.picker.DocsUploadView();

  const picker = new g.picker.PickerBuilder()
    .addView(docsView)
    .addView(uploadView)
    .setOAuthToken(accessToken)
    .setOrigin(pickerOrigin)
    .setCallback((data: any) => {
      if (data.action === g.picker.Action.PICKED) {
        const pickedDoc = data.docs?.[0];
        if (pickedDoc) {
          onPicked({
            id: pickedDoc.id,
            name: pickedDoc.name,
            mimeType: pickedDoc.mimeType,
            iconLink: pickedDoc.iconUrl,
            webViewLink: pickedDoc.url,
            size: pickedDoc.sizeBytes ? `${Math.round(pickedDoc.sizeBytes / 1024)} KB` : undefined,
          });
        }
      } else if (data.action === g.picker.Action.CANCEL) {
        if (onCancel) onCancel();
      }
    })
    .build();

  picker.setVisible(true);
}

// List files from Google Drive
export async function listGoogleDriveFiles(accessToken: string, query?: string): Promise<GoogleDriveFile[]> {
  const q = query ? encodeURIComponent(query) : encodeURIComponent("trashed = false");
  const fields = encodeURIComponent('files(id,name,mimeType,iconLink,webViewLink,webContentLink,thumbnailLink,size,modifiedTime,owners)');
  const url = `https://www.googleapis.com/drive/v3/files?q=${q}&pageSize=40&fields=${fields}&orderBy=modifiedTime desc`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    let errorMsg = `Google Drive request failed with status ${response.status}`;
    try {
      const errorData = await response.json();
      if (errorData.error?.message) {
        errorMsg = errorData.error.message;
      }
    } catch (_) {}
    throw new GoogleDriveApiError(errorMsg, response.status);
  }

  const data = await response.json();
  return data.files || [];
}

// Create a new text/markdown file in Google Drive
export async function createGoogleDriveFile(
  accessToken: string,
  fileName: string,
  content: string,
  mimeType: string = 'text/plain'
): Promise<GoogleDriveFile> {
  const metadata = {
    name: fileName,
    mimeType: mimeType,
  };

  const boundary = '-------MindStormBoundary' + Math.random().toString(36).substring(2);
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const multipartRequestBody =
    delimiter +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata) +
    delimiter +
    `Content-Type: ${mimeType}\r\n\r\n` +
    content +
    closeDelimiter;

  const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body: multipartRequestBody,
  });

  if (!response.ok) {
    let errorMsg = `Google Drive file creation failed with status ${response.status}`;
    try {
      const errorData = await response.json();
      if (errorData.error?.message) errorMsg = errorData.error.message;
    } catch (_) {}
    throw new GoogleDriveApiError(errorMsg, response.status);
  }

  return await response.json();
}

// Delete a Google Drive file (mutating operation requires confirmation)
export async function deleteGoogleDriveFile(accessToken: string, fileId: string): Promise<void> {
  const response = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    let errorMsg = `Google Drive delete failed with status ${response.status}`;
    try {
      const errorData = await response.json();
      if (errorData.error?.message) errorMsg = errorData.error.message;
    } catch (_) {}
    throw new GoogleDriveApiError(errorMsg, response.status);
  }
}
