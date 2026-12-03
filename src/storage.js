export const loadSave = () => {
    const save = localStorage.getItem("maxhub_boutique");
    if (save) return JSON.parse(save);

    return {credits_depenses: 0, items_debloques: []};
}

export const Save = (data) => {
    localStorage.setItem("maxhub_boutique", JSON.stringify(data));
}
