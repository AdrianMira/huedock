import { hexToHsl, hslToHex } from "./color-utils.js";

// GENERATOR MODES

function generateComplementaryPalette(totalColors, settingsObj) {
    const h = getReferenceHue(settingsObj);
    const hComp = (h + 180) % 360;
    const mainColorsCount = Math.ceil(totalColors / 2);
    const hues = [];

    for (let i = 0; i < totalColors; i++) {
        if (i < mainColorsCount) {
            hues.push(h);
        } else {
            hues.push(hComp);
        }
    }

    return hues;
}

function generateAnalogousPalette(totalColors, settingsObj) {
    const h = getReferenceHue(settingsObj);
    const direction = randomNumberGenerator(0, 1);
    const hues = [];

    for (let i = 0; i < totalColors; i++) {
        let hueOffset = i * 15;

        if (direction === 0) {
            hueOffset = -hueOffset;
        }

        const newHue = (h + hueOffset + 360) % 360;
        hues.push(newHue);
    }

    return hues;
}

function generateTriadicPalette(totalColors, settingsObj) {
    const h = getReferenceHue(settingsObj);
    const hues = [];
    const triadicHues = [h, (h + 120) % 360, (h + 240) % 360];

    for (let i = 0; i < totalColors; i++) {
        const hueIndex = i % 3;
        hues.push(triadicHues[hueIndex]);
    }

    return hues;
}

function generateMonochromaticPalette(totalColors, settingsObj) {
    const h = getReferenceHue(settingsObj);
    const hues = [];

    for (let i = 0; i < totalColors; i++) {
        hues.push(h);
    }

    return hues;
}

function generateSplitComplementaryPalette(totalColors, settingsObj) {
    const h = getReferenceHue(settingsObj);
    const hues = [];
    const splitHues = [h, (h + 150) % 360, (h + 210) % 360];

    for (let i = 0; i < totalColors; i++) {
        const hueIndex = i % 3;
        hues.push(splitHues[hueIndex]);
    }

    return hues;
}

function generateTetradicPalette(totalColors, settingsObj) {
    const h = getReferenceHue(settingsObj);
    const hues = [];
    const tetradicHues = [h, (h + 60) % 360, (h + 180) % 360, (h + 240) % 360];

    for (let i = 0; i < totalColors; i++) {
        const hueIndex = i % 4;
        hues.push(tetradicHues[hueIndex]);
    }

    return hues;
}

// STYLES AND OTHER COMPLEMENTARY FUNCTIONS

function applyRandomStyle(hues) {
    const colors = [];
    const style = randomNumberGenerator(1, 5);
    const mainColorIndex = randomNumberGenerator(0, hues.length - 1);
    const neutralIndexes = [];

    // Choose neutral color positions
    if (style === 5 && hues.length >= 3) {
        let neutralCount = 1;

        if (hues.length >= 4) {
            neutralCount = randomNumberGenerator(1, 2);
        }

        while (neutralIndexes.length < neutralCount) {
            const index = randomNumberGenerator(0, hues.length - 1);

            if (!neutralIndexes.includes(index)) {
                neutralIndexes.push(index);
            }
        }
    }

    // Set lightness range depending on style
    let minLightness = 30;
    let maxLightness = 80;

    if (style === 1) {
        // Pastel
        minLightness = 56;
        maxLightness = 92;
    } else if (style === 2) {
        // Vibrant
        minLightness = 30;
        maxLightness = 75;
    } else if (style === 3) {
        // Dark with light accent
        minLightness = 25;
        maxLightness = 45;
    } else if (style === 4) {
        // Main and secondary
        minLightness = 30;
        maxLightness = 82;
    }

    // Generate different lightness levels
    const lightnessLevels = [];
    let levelsCount = hues.length;

    if (style === 3) {
        levelsCount--;
    }

    for (let i = 0; i < levelsCount; i++) {
        let l;

        if (levelsCount === 1) {
            l = Math.round((minLightness + maxLightness) / 2);
        } else {
            const step = (maxLightness - minLightness) / (levelsCount - 1);
            l = Math.round(minLightness + step * i);
        }

        lightnessLevels.push(l);
    }

    // Add one light color to the dark style
    if (style === 3) {
        lightnessLevels.push(75);
    }

    // Shuffle lightness levels
    for (let i = lightnessLevels.length - 1; i > 0; i--) {
        const randomIndex = randomNumberGenerator(0, i);
        const temporaryValue = lightnessLevels[i];

        lightnessLevels[i] = lightnessLevels[randomIndex];
        lightnessLevels[randomIndex] = temporaryValue;
    }

    // Apply visual style
    for (let i = 0; i < hues.length; i++) {
        const h = hues[i];
        const l = lightnessLevels[i];
        let s;

        if (style === 1) {
            // Pastel
            s = randomNumberGenerator(40, 70);
        } else if (style === 2) {
            // Vibrant
            s = randomNumberGenerator(70, 95);
        } else if (style === 3) {
            // Dark with light accent
            s = randomNumberGenerator(35, 80);
        } else if (style === 4) {
            // Main and secondary
            if (i === mainColorIndex) {
                s = randomNumberGenerator(80, 95);
            } else {
                s = randomNumberGenerator(15, 50);
            }
        } else {
            // Colors with neutrals
            if (neutralIndexes.includes(i)) {
                s = randomNumberGenerator(0, 12);
            } else {
                s = randomNumberGenerator(60, 90);
            }
        }

        colors.push(hslToHex(h, s, l));
    }
    return colors;
}

function generateRandomColor() {
    const red = randomNumberGenerator(0, 255);
    const green = randomNumberGenerator(0, 255);
    const blue = randomNumberGenerator(0, 255);

    return `rgb(${red}, ${green}, ${blue})`;
}

function getReferenceHue(settingsObj) {
    if (settingsObj.useReferenceColor) {
        const referenceColor = hexToHsl(settingsObj.referenceColor);
        return referenceColor.h;
    }

    return randomNumberGenerator(0, 359);
}

function randomNumberGenerator(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

export {
    generateComplementaryPalette,
    generateAnalogousPalette,
    generateTriadicPalette,
    generateMonochromaticPalette,
    generateSplitComplementaryPalette,
    generateTetradicPalette,
    applyRandomStyle,
    generateRandomColor
};