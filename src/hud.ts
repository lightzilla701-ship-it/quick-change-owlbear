import OBR, { isImage, type Image } from "@owlbear-rodeo/sdk";
import { FORMS_KEY, type SavedForm } from "./constants";
import "./hud.css";

const root = document.querySelector<HTMLDivElement>("#hud")!;
let token: Image | null = null;
let forms: SavedForm[] = [];

function uid() { return crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`; }

function readForms(item: Image): SavedForm[] {
  const raw = item.metadata[FORMS_KEY];
  if (!Array.isArray(raw)) return [];
  return raw.filter((x): x is SavedForm => {
    if (!x || typeof x !== "object") return false;
    const v = x as Partial<SavedForm>;
    return typeof v.id === "string" && typeof v.name === "string" && !!v.image && typeof v.image.url === "string";
  });
}

async function loadSelectedImage() {
  const selection = await OBR.player.getSelection();
  if (!selection || selection.length !== 1) return;
  const items = await OBR.scene.items.getItems(selection);
  const item = items[0];

  // Não restringe mais à camada CHARACTER: qualquer imagem selecionada
  // pode ter suas próprias formas salvas.
  if (item && isImage(item)) {
    token = item;
    forms = readForms(item);

    if (forms.length === 0) {
      const firstForm: SavedForm = {
        id: uid(),
        name: item.name ? `${item.name} (original)` : "Original",
        image: { ...item.image },
        createdAt: Date.now()
      };
      await saveForms([firstForm]);
    }
  }
}

async function saveForms(next: SavedForm[]) {
  if (!token) return;
  const id = token.id;
  await OBR.scene.items.updateItems([id], (items) => {
    const item = items[0];
    if (item && isImage(item)) item.metadata[FORMS_KEY] = next;
  });
  forms = next;
}

async function apply(form: SavedForm) {
  if ((await OBR.player.getRole()) !== "GM" || !token) return;
  const id = token.id;
  await OBR.scene.items.updateItems([id], (items) => {
    const item = items[0];
    if (!item || !isImage(item)) return;
    const old = item.image;
    if (old.width > 0 && old.height > 0 && form.image.width > 0 && form.image.height > 0) {
      item.scale.x *= old.width / form.image.width;
      item.scale.y *= old.height / form.image.height;
    }
    item.image = { ...form.image };
  });
}

async function addFromLibrary() {
  if ((await OBR.player.getRole()) !== "GM" || !token) return;

  // Mantém o seletor na categoria correspondente ao elemento selecionado.
  const picked = await OBR.assets.downloadImages(true, undefined, token.layer as "MAP" | "PROP" | "MOUNT" | "CHARACTER" | "ATTACHMENT" | "NOTE");
  if (!picked?.length) return;
  const urls = new Set(forms.map(f => f.image.url));
  const added: SavedForm[] = picked
    .filter((asset) => !urls.has(asset.image.url))
    .map((asset) => ({
      id: uid(),
      name: asset.name || "Forma",
      image: { ...asset.image },
      createdAt: Date.now()
    }));
  if (added.length) {
    await saveForms([...forms, ...added]);
    render();
  }
}

async function removeForm(formId: string) {
  if ((await OBR.player.getRole()) !== "GM" || !token) return;
  const form = forms.find(f => f.id === formId);
  if (!form) return;
  const ok = window.confirm(`Excluir "${form.name}" das formas salvas deste elemento?`);
  if (!ok) return;
  await saveForms(forms.filter(f => f.id !== formId));
  render();
}

function render() {
  if (!token) {
    root.innerHTML = `<div class="hud empty">Selecione 1 imagem</div>`;
    return;
  }
  root.innerHTML = `<div class="hud"><div class="forms">
    ${forms.map(f => `<button class="form" data-form="${f.id}" title="${f.name.replace(/"/g, "&quot;")}"><img src="${f.image.url}" alt=""></button>`).join("")}
    <button class="add" id="add" title="Adicionar imagens da biblioteca">+</button>
  </div></div>`;

  root.querySelectorAll<HTMLButtonElement>("[data-form]").forEach(button => {
    button.addEventListener("click", () => {
      const form = forms.find(f => f.id === button.dataset.form);
      if (form) apply(form);
    });
    button.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const formId = button.dataset.form;
      if (formId) removeForm(formId);
    });
  });
  root.querySelector<HTMLButtonElement>("#add")?.addEventListener("click", addFromLibrary);
}

OBR.onReady(async () => {
  if ((await OBR.player.getRole()) !== "GM") return;
  await loadSelectedImage();
  render();
});
