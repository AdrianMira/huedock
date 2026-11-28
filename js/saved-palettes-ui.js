


function renderSavedPalettes(savedPalettes, savedPalettesList, numberPalettes) {
    savedPalettesList.innerHTML = "";

    numberPalettes.textContent = savedPalettes.length;

    if (savedPalettes.length === 0) {
        const emptyMessageDiv = document.createElement("div");
        emptyMessageDiv.classList.add("empty-message");

        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "No palettes found...";

        emptyMessageDiv.append(emptyMessage);
        savedPalettesList.append(emptyMessageDiv);
        return;
    }

    for (const palette of savedPalettes) {

        // Create elements
        const savedPalette = document.createElement("article");
        const savedPaletteWrapper = document.createElement("div");

        const savedPaletteInfo = document.createElement("div");
        const savedPaletteName = document.createElement("h3");
        const savedPaletteNColors = document.createElement("p");
        const savedPaletteNColorsSpan = document.createElement("span");

        const savedPalettePreview = document.createElement("div");

        const savedPaletteButtons = document.createElement("div");
        const savedPaletteLoadBtn = document.createElement("button");
        const savedPaletteLoadIcon = document.createElement("img");
        const savedPaletteDeleteBtn = document.createElement("button");
        const savedPaletteDeleteIcon = document.createElement("img");

        // Classes
        savedPalette.classList.add("saved-palette");
        savedPaletteWrapper.classList.add("wrapper");

        savedPaletteInfo.classList.add("saved-palette__info");
        savedPaletteNColorsSpan.classList.add("saved-palette__number-of-colors");

        savedPalettePreview.classList.add("saved-palette__preview", "flex");

        savedPaletteButtons.classList.add("saved-palette__buttons", "flex");

        savedPaletteLoadBtn.classList.add("btn", "btn--primary");
        savedPaletteLoadIcon.classList.add("btn__icon");

        savedPaletteDeleteBtn.classList.add("btn", "btn--danger");
        savedPaletteDeleteIcon.classList.add("btn__icon");

        // Attributes and values
        savedPalette.dataset.id = palette.id;

        savedPaletteName.textContent = palette.paletteName;
        savedPaletteNColorsSpan.textContent = palette.colors.length;

        savedPaletteLoadBtn.type = "button";
        savedPaletteLoadIcon.src = "assets/icons/move-up-right.svg";
        savedPaletteLoadIcon.alt = "";

        savedPaletteDeleteBtn.type = "button";
        savedPaletteDeleteBtn.setAttribute("aria-label", "Delete palette");
        savedPaletteDeleteIcon.src = "assets/icons/trash.svg";
        savedPaletteDeleteIcon.alt = "";

        // Create color preview
        for (const color of palette.colors) {
            const savedPaletteColor = document.createElement("div");

            savedPaletteColor.classList.add("saved-palette__color");
            savedPaletteColor.style.backgroundColor = color;

            savedPalettePreview.append(savedPaletteColor);
        }

        // Append info
        savedPaletteNColors.append(savedPaletteNColorsSpan, " colors");
        savedPaletteInfo.append(savedPaletteName, savedPaletteNColors);

        // Append buttons
        savedPaletteLoadBtn.append(savedPaletteLoadIcon, "Load");
        savedPaletteDeleteBtn.append(savedPaletteDeleteIcon);

        savedPaletteButtons.append(
            savedPaletteLoadBtn,
            savedPaletteDeleteBtn
        );

        // Append card content
        savedPaletteWrapper.append(
            savedPaletteInfo,
            savedPalettePreview,
            savedPaletteButtons
        );

        savedPalette.append(savedPaletteWrapper);

        // Insert into DOM
        savedPalettesList.append(savedPalette);
    }
}

export { renderSavedPalettes };