import {
    rgbStringToHex,
    hexToHsl,
    hslToHex
} from "./color-utils.js";

import {
    generateComplementaryPalette,
    generateAnalogousPalette,
    generateTriadicPalette,
    generateMonochromaticPalette,
    generateSplitComplementaryPalette,
    generateTetradicPalette,
    applyRandomStyle,
    generateRandomColor
} from "./color-generation.js";

import {
    createColorCard,
    renderColorCards,
    updatePalette,
    updateDeleteIcons
} from "./generator-ui.js";

import { renderSavedPalettes } from "./saved-palettes-ui.js";

// APPLICATION STATE
const paletteObj = {
    paletteName: "Palette",
    colors: [
        "#FFFFFF",
        "#FFFFFF",
        "#FFFFFF"
    ]
};

let savedPalettes = [];

// Generation settings
const settingsObj = {
    generationModes: {
        random: generateRandomPalette,
        complementary: generateComplementaryPalette,
        analogous: generateAnalogousPalette,
        triadic: generateTriadicPalette,
        monochromatic: generateMonochromaticPalette,
        splitComplementary: generateSplitComplementaryPalette,
        tetradic: generateTetradicPalette
    },
    modeDescriptions: {
        random: "Creates palette with random colors",
        complementary: "Fill palette with complementary colors",
        analogous: "Creates palettes using neighboring colors on the color wheel",
        triadic: "Creates palettes using three colors equally spaced on the color wheel",
        monochromatic: "Creates palettes using variations of a single hue",
        splitComplementary: "Creates palettes using a base hue and two hues near its complement",
        tetradic: "Creates palettes using two pairs of complementary hues"
    },
    actualMode: "random",
    referenceColor: null,
    useReferenceColor: false,
    referenceColorDescriptions: [
        [true, "The palette will be generated using this color as a reference."],
        [false, "A reference color will be chosen automatically."]
    ]
}

// Color card limits
const MIN_COLOR_CARDS = 3;
const MAX_COLOR_CARDS = 5;

// Currently edited card
let editingColorCard = null;

// DOM REFERENCES — GENERATOR

// Generation controls and settings dialog
const generateBtn = document.querySelector(".generation-buttons__generate");

const settingsBtn = document.querySelector(".generation-buttons__settings");
const settingsModal = document.querySelector(".settings-dialog");
const settingsForm = settingsModal.querySelector("#settings-dialog__form");
const settingsModeDescription = settingsModal.querySelector(".generation-mode__description");
const settingsColorCheckBox = settingsModal.querySelector("#reference-color-checkbox");
const settingsColorInput = settingsModal.querySelector("#reference-color");
const settingsColorCodeInput = settingsModal.querySelector("#reference-color-code");
const settingsColorDescription = settingsModal.querySelector(".reference-color-description");
const settingsCloseBtn = settingsModal.querySelector("button[type=button]");

const editColorModal = document.querySelector(".edit-color-dialog");
const editColorCodeInput = editColorModal.querySelector("#actual-color__code");
const editActualColorInput = editColorModal.querySelector(".actual-color");
const editColorCloseBtn = editColorModal.querySelector(".dialog__buttons button")

const savePaletteBtn = document.querySelector(".palette-options__save");
const savePaletteModal = document.querySelector(".save-palette-dialog");
const savePaletteCloseBtn = savePaletteModal.querySelector("button[type=button]");
const savePaletteNameInput = savePaletteModal.querySelector("#palette-name");

// Generation mode selector
const settingsGenerationMode = settingsModal.querySelector("#generation-mode");

// Color cards and preview
const palette = document.querySelector(".palette");
const colorCardList = document.querySelector(".palette__color-list");
const addColorBtn = document.querySelector(".palette__add-color");

const palettePreview = document.querySelector(".palette-preview");

// Color counters
const paletteNColors = document.querySelector(".palette-options .number-of-colors");
const savePaletteModalNColors = savePaletteModal.querySelector(".number-of-colors");

// Navigation and views
const generatorModeLink = document.querySelector("#generator-mode");
const savedPalettesModeLink = document.querySelector("#saved-palettes-mode");

const generatorModeView = document.querySelector(".generator-view");
const savedPalettesModeView = document.querySelector(".saved-palettes-view");

// DOM REFERENCES — SAVED PALETTES

// Delete confirmation dialog
const deletePaleteModal = document.querySelector(".dialog-delete-palette");
const deletePaleteModalCancelBtn = deletePaleteModal.querySelector(".btn--secondary");
const deletePaleteModalConfirmBtn = deletePaleteModal.querySelector(".btn--danger");
const namePaleteModal = deletePaleteModal.querySelector(".palette-name");

// Saved palette list and counter
const savedPalettesList = savedPalettesModeView.querySelector(".saved-palettes__list");
const numberPalettes = savedPalettesModeView.querySelector(".number-of-palettes");

// Search controls
const searchPalettesInput = document.querySelector("#search-palettes");
const showAllPalettesBtn = document.querySelector("#show-all-palettes");

// GENERATOR CONTROLLER FUNCTIONS

function generatePalette() {
    const colorCards = palette.querySelectorAll(".color-card");
    const unlockedIndexes = [];

    // Find unlocked cards
    for (let i = 0; i < colorCards.length; i++) {
        if (!colorCards[i].classList.contains("locked")) {
            unlockedIndexes.push(i);
        }
    }

    if (unlockedIndexes.length === 0) return;

    const generationMode = settingsObj.generationModes[settingsObj.actualMode];

    if (settingsObj.actualMode === "random") {
        generationMode();
    } else {
        // First pass: generate hues
        const hues = generationMode(unlockedIndexes.length, settingsObj);

        // Second pass: apply a visual style
        const colors = applyRandomStyle(hues);

        // Update unlocked colors
        for (let i = 0; i < unlockedIndexes.length; i++) {
            const originalIndex = unlockedIndexes[i];
            paletteObj.colors[originalIndex] = colors[i];
        }
    }

    renderColorCards(colorCardList, paletteObj);
}

function generateRandomPalette() {
    const paletteColorCards = palette.querySelectorAll(".color-card");

    for (let i = 0; i < paletteColorCards.length; i++) {
        const colorCard = paletteColorCards[i];

        // Do not change locked colors
        if (colorCard.classList.contains("locked")) {
            continue;
        }
        paletteObj.colors[i] = rgbStringToHex(generateRandomColor());
    }
}

// SETTINGS UI HELPER

function updateReferenceControls() {
    const isRandom = settingsGenerationMode.value === "random";
    const useReferenceColor = settingsColorCheckBox.checked;

    settingsColorCheckBox.disabled = isRandom;

    settingsColorInput.disabled = isRandom || !useReferenceColor;
    settingsColorCodeInput.disabled = isRandom || !useReferenceColor;

    if (useReferenceColor && !isRandom) {
        settingsColorDescription.textContent =
            settingsObj.referenceColorDescriptions[0][1];
    } else {
        settingsColorDescription.textContent =
            settingsObj.referenceColorDescriptions[1][1];
    }
}

// INPUT VALIDATION HELPERS

function isValidHex(hex) {
    return /^#[0-9a-fA-F]{6}$/.test(hex);
}

function isValidPaletteName(name) {
    return name.trim().length > 0 && name.trim().length <= 50;
}

// INITIAL RENDER
renderColorCards(colorCardList, paletteObj);
updateDeleteIcons(colorCardList, MIN_COLOR_CARDS);
renderSavedPalettes(savedPalettes, savedPalettesList, numberPalettes);

// EVENT LISTENERS

// Navigation between generator and saved palettes
generatorModeLink.addEventListener("click", (e) => {
    e.preventDefault();

    if (!generatorModeLink.classList.contains("nav-link--active")) {
        generatorModeLink.classList.add("nav-link--active");
        savedPalettesModeLink.classList.remove("nav-link--active");

        generatorModeView.classList.remove("hidden");
        savedPalettesModeView.classList.add("hidden");
    }
})

savedPalettesModeLink.addEventListener("click", async (e) => {
    e.preventDefault();

    if (!savedPalettesModeLink.classList.contains("nav-link--active")) {
        savedPalettesModeLink.classList.add("nav-link--active");
        generatorModeLink.classList.remove("nav-link--active");

        generatorModeView.classList.add("hidden");
        savedPalettesModeView.classList.remove("hidden");
    }

    // Fetch --> Show all palettes (GET)
    const url = "/api/palettes";
    const headers = new Headers({ "Content-Type": "application/json" });
    const obj = {
        method: "GET",
        headers
    }

    try {
        savedPalettesList.textContent = "Loading palettes...";

        const response = await fetch(url, obj);
        if (!response.ok) {
            throw new Error(`HTTP ERROR: ${response.status}`);
        }

        const data = await response.json();
        savedPalettes = [...data];

        renderSavedPalettes(savedPalettes, savedPalettesList, numberPalettes);

    } catch (error) {
        console.error("Error loading palettes:", error);
        savedPalettesList.textContent = "Error loading palettes.";
        alert("Error loading palettes. Please try again.");
    }
})

// Generate palette
generateBtn.addEventListener("click", () => {
    generatePalette();
})

// Generator dialogs

// Generation settings
settingsBtn.addEventListener("click", () => {
    settingsGenerationMode.value = settingsObj.actualMode;

    settingsColorCheckBox.checked = settingsObj.actualMode !== "random" && settingsObj.useReferenceColor;

    const color = settingsObj.referenceColor || "#FFFFFF";
    settingsColorInput.value = color;
    settingsColorCodeInput.value = color;

    settingsModeDescription.textContent = settingsObj.modeDescriptions[settingsObj.actualMode];

    updateReferenceControls();
    settingsModal.showModal();
});

settingsGenerationMode.addEventListener("change", () => {
    settingsModeDescription.textContent =
        settingsObj.modeDescriptions[settingsGenerationMode.value];

    if (settingsGenerationMode.value === "random") {
        settingsColorCheckBox.checked = false;
    }

    updateReferenceControls();
});

settingsColorCheckBox.addEventListener("change", () => {
    updateReferenceControls();
});

settingsColorInput.addEventListener("input", () => {
    settingsColorCodeInput.value = settingsColorInput.value;
});

settingsColorCodeInput.addEventListener("input", () => {
    const color = settingsColorCodeInput.value.trim();

    settingsColorCodeInput.setCustomValidity("");

    if (isValidHex(color)) {
        settingsColorInput.value = color;
    }
});

settingsForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const useReferenceColor = settingsGenerationMode.value !== "random" && settingsColorCheckBox.checked;

    if (useReferenceColor && !isValidHex(settingsColorCodeInput.value.trim())) {
        settingsColorCodeInput.setCustomValidity("Enter a valid HEX color, for example #FF5733.");
        settingsColorCodeInput.reportValidity();
        return;
    }

    settingsColorCodeInput.setCustomValidity("");

    settingsObj.actualMode = settingsGenerationMode.value;
    settingsObj.useReferenceColor = useReferenceColor;
    settingsObj.referenceColor = settingsColorInput.value.toUpperCase();

    settingsModal.close();
});

settingsCloseBtn.addEventListener("click", () => {
    settingsModal.close();
});

// Edit color dialog
editColorCodeInput.addEventListener("input", () => {
    editColorCodeInput.setCustomValidity("");

    if (isValidHex(editColorCodeInput.value.trim())) {
        editActualColorInput.style.backgroundColor = editColorCodeInput.value.trim();
    }
});

editColorModal.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!editingColorCard) return;

    const newColor = editColorCodeInput.value.trim();

    if (!isValidHex(newColor)) {
        editColorCodeInput.setCustomValidity("Enter a valid HEX color, for example #FF5733.");
        editColorCodeInput.reportValidity();
        return;
    }

    editColorCodeInput.setCustomValidity("");

    const colorCards = [...colorCardList.querySelectorAll(".color-card")];
    const index = colorCards.indexOf(editingColorCard);

    if (index === -1) return;

    paletteObj.colors[index] = newColor.toUpperCase();

    renderColorCards(colorCardList, paletteObj);
    editColorModal.close();
});

editColorCloseBtn.addEventListener("click", () => {
    editColorModal.close();
})

// Save palette dialog and API request
savePaletteBtn.addEventListener("click", () => {
    savePaletteModal.showModal();

    // show colors in palette preview
    const palettePreviewColors = savePaletteModal.querySelectorAll(".palette-preview__color");
    const paletteColors = paletteObj.colors;

    palettePreviewColors.forEach((color, id) => {
        color.style.backgroundColor = paletteColors[id];
    })
})

savePaletteCloseBtn.addEventListener("click", () => {
    savePaletteModal.close();
})

savePaletteNameInput.addEventListener("input", () => {
    savePaletteNameInput.setCustomValidity("");
});

savePaletteModal.addEventListener("submit", async (e) => {
    e.preventDefault();

    const paletteName = savePaletteNameInput.value.trim();
    if (!isValidPaletteName(paletteName)) {
        savePaletteNameInput.setCustomValidity("Palette name must contain between 1 and 50 characters.");
        savePaletteNameInput.reportValidity();
        return;
    }
    savePaletteNameInput.setCustomValidity("");

    const saveConfirmBtn = savePaletteModal.querySelector('button[type="submit"]');
    if (saveConfirmBtn.disabled)
        return;

    const originalContent = saveConfirmBtn.innerHTML;

    const newPalette = {
        paletteName,
        colors: paletteObj.colors.map(color => rgbStringToHex(color))
    };

    const url = "/api/palettes";
    const obj = {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newPalette)
    };

    try {
        saveConfirmBtn.disabled = true;
        saveConfirmBtn.textContent = "Saving...";

        const response = await fetch(url, obj);

        if (!response.ok) {
            throw new Error(`HTTP ERROR: ${response.status}`);
        }

        const data = await response.json();
        savedPalettes.push(data);

        paletteObj.paletteName = paletteName;

        savePaletteModal.close();
        savePaletteNameInput.value = "";

        renderSavedPalettes(savedPalettes, savedPalettesList, numberPalettes);

    } catch (error) {
        console.error("Error saving palette:", error);
        alert("Error saving palette. Please try again.");

    } finally {
        saveConfirmBtn.disabled = false;
        saveConfirmBtn.innerHTML = originalContent;
    }

});

// Color card interactions: delete, lock and edit
palette.addEventListener("click", (e) => {

    // Delete color
    const deleteBtn = e.target.closest(".color-card__delete");

    if (deleteBtn) {
        const colorCard = deleteBtn.closest(".color-card");
        const paletteColorCards = [...palette.querySelectorAll(".color-card")];

        if (paletteColorCards.length > MIN_COLOR_CARDS) {
            if (!colorCard.classList.contains("locked")) {
                const colorIndex = paletteColorCards.indexOf(colorCard);

                colorCard.remove();
                updatePalette(colorCardList, paletteObj);

                // Update palette preview
                const palettePreviewColors = savePaletteModal.querySelectorAll(".palette-preview__color");
                palettePreviewColors[colorIndex].remove();

                // Update number of colors
                paletteNColors.textContent = paletteColorCards.length - 1;
                savePaletteModalNColors.textContent = paletteColorCards.length - 1;

                addColorBtn.classList.remove("hidden");
                updateDeleteIcons(colorCardList, MIN_COLOR_CARDS);
            }
        }
    }

    // Lock color
    const lockBtn = e.target.closest(".color-card__lock");

    if (lockBtn) {
        const colorCard = lockBtn.closest(".color-card");
        colorCard.classList.toggle("locked");

        const lockIcon = lockBtn.querySelector("img");

        if (colorCard.classList.contains("locked")) {
            lockIcon.src = "assets/icons/lock.svg";
            lockBtn.setAttribute("aria-label", "Unlock color");
        } else {
            lockIcon.src = "assets/icons/lock-open.svg";
            lockBtn.setAttribute("aria-label", "Lock color");
        }

        updateDeleteIcons(colorCardList, MIN_COLOR_CARDS);
    }

    // Edit color
    const editBtn = e.target.closest(".color-card__edit");

    if (editBtn) {
        editingColorCard = editBtn.closest(".color-card");

        const currentColor = paletteObj.colors[
            [...colorCardList.children].indexOf(editingColorCard)
        ];

        editColorCodeInput.value = currentColor;

        const actualColor = editColorModal.querySelector(".actual-color");
        actualColor.style.backgroundColor = currentColor;

        editColorModal.showModal();
    }
});

addColorBtn.addEventListener("click", () => {
    const paletteColorCards = palette.querySelectorAll(".color-card");

    if (paletteColorCards.length < MAX_COLOR_CARDS) {
        createColorCard(colorCardList, palettePreview);
        updatePalette(colorCardList, paletteObj);

        // update number colors text
        paletteNColors.textContent = paletteColorCards.length + 1;
        savePaletteModalNColors.textContent = paletteColorCards.length + 1;

        // update delete img
        updateDeleteIcons(colorCardList, MIN_COLOR_CARDS);
    }

    if (paletteColorCards.length === MAX_COLOR_CARDS - 1) {
        addColorBtn.classList.add("hidden");
    }
});

// SAVED PALETTE EVENTS

savedPalettesList.addEventListener("click", (e) => {
    // Load palette --> GENERATOR
    const paletteLoadBtn = e.target.closest(".saved-palette__buttons .btn--primary");

    if (paletteLoadBtn) {

        // Get saved palette by ID
        const paletteCardLoaded = paletteLoadBtn.closest(".saved-palette");
        const paletteId = Number(paletteCardLoaded.dataset.id);

        const paletteLoaded = savedPalettes.find((palette) => {
            return palette.id === paletteId;
        });

        if (paletteLoaded) {

            // Update Generator state
            paletteObj.paletteName = paletteLoaded.paletteName;
            paletteObj.colors = [...paletteLoaded.colors];

            // Clear previous cards and preview
            colorCardList.innerHTML = "";
            palettePreview.innerHTML = "";

            // Create cards and render
            for (const color of paletteObj.colors) {
                createColorCard(colorCardList, palettePreview);
            }
            renderColorCards(colorCardList, paletteObj);

            // Update counters
            paletteNColors.textContent = paletteObj.colors.length;
            savePaletteModalNColors.textContent = paletteObj.colors.length;

            // Update delete icons
            updateDeleteIcons(colorCardList, MIN_COLOR_CARDS);

            // Show or hide Add Color
            if (paletteObj.colors.length >= MAX_COLOR_CARDS) {
                addColorBtn.classList.add("hidden");
            } else {
                addColorBtn.classList.remove("hidden");
            }

            // Switch to Generator
            savedPalettesModeLink.classList.remove("nav-link--active");
            generatorModeLink.classList.add("nav-link--active");

            generatorModeView.classList.remove("hidden");
            savedPalettesModeView.classList.add("hidden");
        }
    }

    // Delete palette --> Delete state too
    const paletteDeleteBtn = e.target.closest(".saved-palette__buttons .btn--danger");

    if (paletteDeleteBtn) {
        deletePaleteModal.showModal();

        const paletteCardLoaded = paletteDeleteBtn.closest(".saved-palette");
        const paletteName = paletteCardLoaded.querySelector("h3");
        namePaleteModal.textContent = paletteName.textContent;

        deletePaleteModal.dataset.idDelete = paletteCardLoaded.dataset.id;
    }
})

deletePaleteModalCancelBtn.addEventListener("click", () => {
    deletePaleteModal.close();
})

deletePaleteModalConfirmBtn.addEventListener("click", async () => {
    const paletteDeletedIndex = savedPalettes.findIndex((palette) => {
        return palette.id === Number(deletePaleteModal.dataset.idDelete);
    });

    if (paletteDeletedIndex === -1 || deletePaleteModalConfirmBtn.disabled) return;

    const originalContent = deletePaleteModalConfirmBtn.innerHTML;

    const url = `/api/palettes/${savedPalettes[paletteDeletedIndex].id}`;
    const obj = { method: "DELETE" };

    try {
        deletePaleteModalConfirmBtn.disabled = true;
        deletePaleteModalConfirmBtn.textContent = "Deleting...";

        const response = await fetch(url, obj);

        if (!response.ok) {
            throw new Error(`HTTP ERROR: ${response.status}`);
        }

        savedPalettes.splice(paletteDeletedIndex, 1);
        renderSavedPalettes(savedPalettes, savedPalettesList, numberPalettes);

        deletePaleteModal.close();

    } catch (error) {
        console.error("Error deleting palette:", error);
        alert("Error deleting palette. Please try again.");

    } finally {
        deletePaleteModalConfirmBtn.disabled = false;
        deletePaleteModalConfirmBtn.innerHTML = originalContent;
    }

});

searchPalettesInput.addEventListener("change", async () => {
    const search = searchPalettesInput.value.trim();
    const url = `/api/palettes?search=${encodeURIComponent(search)}`;

    try {
        savedPalettesList.textContent = "Loading palettes...";

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`HTTP ERROR: ${response.status}`);
        }

        savedPalettes = await response.json();
        renderSavedPalettes(savedPalettes, savedPalettesList, numberPalettes);

        searchPalettesInput.value = "";

    } catch (error) {
        console.error("Error searching palettes:", error);
        savedPalettesList.textContent = "Error searching palettes.";
        alert("Error searching palettes. Please try again.");
    }
});

showAllPalettesBtn.addEventListener("click", () => {
    searchPalettesInput.value = "";
    savedPalettesModeLink.click();
});
