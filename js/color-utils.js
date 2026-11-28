// COLOR CONVERSIONS

function rgbToHex(r, g, b) {
    let hexCode = "#"
    const hexRed = (r).toString(16).padStart(2, "0");
    const hexGreen = (g).toString(16).padStart(2, "0");
    const hexBlue = (b).toString(16).padStart(2, "0");

    hexCode = hexCode.concat(hexRed, hexGreen, hexBlue);
    return hexCode.toUpperCase();
}

function rgbStringToHex(rgbString) {
    if (rgbString.startsWith("#") && rgbString.length === 7) {
        return rgbString;
    }

    const values = rgbString.replace("rgb(", "").replace(")", "");

    const channels = values.split(",");

    const r = Number(channels[0].trim());
    const g = Number(channels[1].trim());
    const b = Number(channels[2].trim());

    return rgbToHex(r, g, b);
}

function hexToRgb(hex) {
    const normalizedHex = hex.replace("#", "");

    if (!/^[0-9a-fA-F]{6}$/.test(normalizedHex)) {
        throw new Error("Invalid HEX color");
    }

    return {
        r: parseInt(normalizedHex.slice(0, 2), 16),
        g: parseInt(normalizedHex.slice(2, 4), 16),
        b: parseInt(normalizedHex.slice(4, 6), 16)
    };
}

function rgbToHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const difference = max - min;

    let h = 0;
    let s = 0;
    let l = (max + min) / 2;

    if (difference !== 0) {
        s = difference / (1 - Math.abs(2 * l - 1));

        switch (max) {
            case r:
                h = ((g - b) / difference) % 6;
                break;
            case g:
                h = (b - r) / difference + 2;
                break;
            case b:
                h = (r - g) / difference + 4;
                break;
        }

        h *= 60;
    }

    if (h < 0) {
        h += 360;
    }

    return {
        h: Math.round(h),
        s: Math.round(s * 100),
        l: Math.round(l * 100)
    };
}

function hexToHsl(hex) {
    const rgb = hexToRgb(hex);

    return rgbToHsl(rgb.r, rgb.g, rgb.b);
}

function hslToRgb(h, s, l) {
    h = ((h % 360) + 360) % 360;
    s /= 100;
    l /= 100;

    const chroma = (1 - Math.abs(2 * l - 1)) * s;
    const x = chroma * (1 - Math.abs((h / 60) % 2 - 1));
    const m = l - chroma / 2;

    let r = 0;
    let g = 0;
    let b = 0;

    if (h < 60) {
        r = chroma;
        g = x;
    } else if (h < 120) {
        r = x;
        g = chroma;
    } else if (h < 180) {
        g = chroma;
        b = x;
    } else if (h < 240) {
        g = x;
        b = chroma;
    } else if (h < 300) {
        r = x;
        b = chroma;
    } else {
        r = chroma;
        b = x;
    }

    return {
        r: Math.round((r + m) * 255),
        g: Math.round((g + m) * 255),
        b: Math.round((b + m) * 255)
    };
}

function hslToHex(h, s, l) {
    const rgb = hslToRgb(h, s, l);

    return rgbToHex(rgb.r, rgb.g, rgb.b);
}

export {
    rgbToHex,
    rgbStringToHex,
    hexToRgb,
    rgbToHsl,
    hexToHsl,
    hslToRgb,
    hslToHex
};