// Use a functional approach for processing the list input
function processInput(text) {
    if (!text) return new Set();
    // 1. Split by newline
    // 2. Map: trim whitespace and convert to lowercase for case-insensitive comparison (optional, but good practice for names)
    // 3. Filter out empty lines/whitespace-only lines
    // 4. Convert to a Set to handle duplicates within the list efficiently
    return new Set(
        text.split('\n')
            .map(item => item.trim())
            .filter(item => item.length > 0)
    );
}

// Base classes to reserve space for the message box, matching the HTML
const MESSAGE_BOX_BASE_CLASSES = 'text-center text-sm mt-4 mb-4 min-h-[1.5rem]';

// Initialize Lucide icons on page load (for the copy buttons)
document.addEventListener('DOMContentLoaded', () => {
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
});

// Main comparison function, called when the 'Compare' button is clicked
function compareLists() {
    const textA = document.getElementById('listA').value;
    const textB = document.getElementById('listB').value;

    const setA = processInput(textA);
    const setB = processInput(textB);

    if (setA.size === 0 || setB.size === 0) {
        showMessage("Ei vertailtavaa", 'text-red-500');
        document.getElementById('resultsContainer').classList.add('hidden');
        return;
    }

    // --- 1. Intersection (In Both Lists) ---
    // Finds all items that exist in both sets A and B
    const intersection = new Set();
    for (const item of setA) {
        if (setB.has(item)) {
            intersection.add(item);
        }
    }

    // --- 2. Unique to A ---
    // Finds all items that are in A but NOT in B
    const uniqueA = new Set();
    for (const item of setA) {
        if (!setB.has(item)) {
            uniqueA.add(item);
        }
    }

    // --- 3. Unique to B ---
    // Finds all items that are in B but NOT in A
    const uniqueB = new Set();
    for (const item of setB) {
        if (!setA.has(item)) {
            uniqueB.add(item);
        }
    }

    // --- Display Results ---
    document.getElementById('resultIntersection').textContent = Array.from(intersection).sort().join('\n');
    document.getElementById('countIntersection').textContent = `${intersection.size} items`;

    document.getElementById('resultUniqueA').textContent = Array.from(uniqueA).sort().join('\n');
    document.getElementById('countUniqueA').textContent = `${uniqueA.size} items`;

    document.getElementById('resultUniqueB').textContent = Array.from(uniqueB).sort().join('\n');
    document.getElementById('countUniqueB').textContent = `${uniqueB.size} items`;

    document.getElementById('resultsContainer').classList.remove('hidden');
    showMessage("Vertailu valmis!", 'text-green-600');

    // This call is crucial to render the Lucide icons inside the results container
    // which was previously hidden.
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

// Function to display temporary messages (e.g., for copy confirmation)
function showMessage(text, colorClass) {
    const msgBox = document.getElementById('messageBox');
    msgBox.textContent = text;
    // We combine the base classes with the dynamic color class
    msgBox.className = `${MESSAGE_BOX_BASE_CLASSES} ${colorClass}`;
    setTimeout(() => {
        msgBox.textContent = '';
        // When clearing, we reset to the base classes plus the default blue color
        msgBox.className = `${MESSAGE_BOX_BASE_CLASSES} text-blue-600`;
    }, 5000);
}

// New function to copy the content of a specific result element
function copyResult(elementId) {
    const el = document.getElementById(elementId);
    const textToCopy = el.textContent;

    if (!textToCopy.trim()) {
        showMessage('Nothing to copy. The list is empty.', 'text-yellow-600');
        return;
    }

    // Determine the category for the feedback message
    let category = '';
    if (elementId === 'resultUniqueA') category = 'Vain A-listalla';
    else if (elementId === 'resultIntersection') category = 'Molemmissa';
    else if (elementId === 'resultUniqueB') category = 'Vain B-listalla';

    // Use the execCommand fallback for wider compatibility
    const tempTextarea = document.createElement('textarea');
    tempTextarea.value = textToCopy;
    document.body.appendChild(tempTextarea);
    tempTextarea.select();

    try {
        const successful = document.execCommand('copy');
        if (successful) {
            showMessage(`Kopioitiin '${category}' leikepöydälle!`, 'text-blue-600');
        } else {
            showMessage('Kopiointi epäonnistui.', 'text-red-500');
        }
    } catch (err) {
        console.error('Copy command failed:', err);
        showMessage('Kopiointi epäonnistui.', 'text-red-500');
    }
    document.body.removeChild(tempTextarea);
}
