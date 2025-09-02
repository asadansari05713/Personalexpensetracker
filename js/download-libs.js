// Download external libraries
const files = {
    'bootstrap.min.css': 'https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css',
    'bootstrap.bundle.min.js': 'https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/js/bootstrap.bundle.min.js',
    'chart.min.js': 'https://cdn.jsdelivr.net/npm/chart.js',
    'jspdf.min.js': 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'
};

async function downloadLibraries() {
    for (const [fileName, url] of Object.entries(files)) {
        try {
            const response = await fetch(url);
            const content = await response.text();
            
            const link = document.createElement('a');
            const blob = new Blob([content], { type: 'text/plain' });
            link.href = URL.createObjectURL(blob);
            link.download = fileName;
            link.click();
            URL.revokeObjectURL(link.href);
        } catch (error) {
            console.error(`Error downloading ${fileName}:`, error);
        }
    }
}

// Run the download
downloadLibraries();
