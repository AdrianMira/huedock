import { rgbStringToHex } from "./color-utils.js";


function createColorCard(colorCardList, palettePreview) {
    // create
    const colorCard = document.createElement("div");
    const colorCardWrapper = document.createElement("div");
    const colorCardCode = document.createElement("p");

    const colorCardLockBtn = document.createElement("button");
    const colorCardLockIcon = document.createElement("img");

    const colorCardEditBtn = document.createElement("button");
    const colorCardEditIcon = document.createElement("img");

    const colorCardDeleteBtn = document.createElement("button");
    const colorCardDeleteIcon = document.createElement("img");

    // update values
    colorCard.classList.add("color-card");
    colorCardWrapper.classList.add("wrapper", "flex");
    colorCardCode.classList.add("color-card__code");

    colorCardLockBtn.classList.add("btn", "btn--color-action", "color-card__lock");
    colorCardLockBtn.ariaLabel = "block";
    colorCardLockIcon.classList.add("btn__icon");
    colorCardLockIcon.src = "assets/icons/lock-open.svg";

    colorCardEditBtn.classList.add("btn", "btn--color-action", "color-card__edit");
    colorCardEditBtn.ariaLabel = "edit";
    colorCardEditIcon.classList.add("btn__icon");
    colorCardEditIcon.src = "assets/icons/pencil-sparkles.svg"

    colorCardDeleteBtn.classList.add("btn", "btn--color-action", "color-card__delete");
    colorCardDeleteBtn.ariaLabel = "delete";
    colorCardDeleteIcon.classList.add("btn__icon");
    colorCardDeleteIcon.src = "assets/icons/trash.svg"

    colorCardLockBtn.type = "button";
    colorCardEditBtn.type = "button";
    colorCardDeleteBtn.type = "button";

    colorCard.style.backgroundColor = "#FFFFFF";
    colorCardCode.textContent = "#FFFFFF";

    // append
    colorCardWrapper.append(
        colorCardCode,
        colorCardLockBtn,
        colorCardEditBtn,
        colorCardDeleteBtn
    );

    colorCardLockBtn.append(colorCardLockIcon);
    colorCardEditBtn.append(colorCardEditIcon);
    colorCardDeleteBtn.append(colorCardDeleteIcon);

    colorCard.append(colorCardWrapper);
    colorCardList.append(colorCard);

    // create color for preview palette:
    const previewColor = document.createElement("div");
    previewColor.classList.add("palette-preview__color");
    previewColor.style.backgroundColor = "#FFFFFF"

    palettePreview.append(previewColor);
}

function renderColorCards(colorCardList, paletteObj) {
    const paletteColorCards = colorCardList.querySelectorAll(".color-card");

    for (let i = 0; i < paletteColorCards.length; i++) {
        const colorCard = paletteColorCards[i];
        const colorCode = colorCard.querySelector(".color-card__code");

        const currentColor = paletteObj.colors[i];

        if (currentColor != null) {
            colorCard.style.backgroundColor = currentColor;
            colorCode.textContent = currentColor;
        }
    }
}

function updatePalette(colorCardList, paletteObj) {
    const paletteColorCards = colorCardList.querySelectorAll(".color-card");

    paletteObj.colors = [];

    for (const colorCard of paletteColorCards) {
        const color = colorCard.style.backgroundColor || "#FFFFFF";

        paletteObj.colors.push(rgbStringToHex(color));
    }
}

function updateDeleteIcons(colorCardList, MIN_COLOR_CARDS) {
    const cards = colorCardList.querySelectorAll(".color-card");
    const isMinimum = cards.length <= MIN_COLOR_CARDS;

    for (const card of cards) {
        const deleteIcon = card.querySelector(".color-card__delete img");
        const isLocked = card.classList.contains("locked");

        if (isMinimum || isLocked) {
            deleteIcon.src = "assets/icons/trash-off.svg";
        } else {
            deleteIcon.src = "assets/icons/trash.svg";
        }
    }
}

export {
    createColorCard,
    renderColorCards,
    updatePalette,
    updateDeleteIcons
};