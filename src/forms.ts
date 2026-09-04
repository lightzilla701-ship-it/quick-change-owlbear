import OBR, { isImage, type Image } from "@owlbear-rodeo/sdk";
import { FORMS_KEY, POPOVER_ID, TARGET_KEY, type SavedForm } from "./constants";
import "./style.css";

const app = document.querySelector<HTMLDivElement>("#app")!;
let token: Image | null = null;
let forms: SavedForm[] = [];

function uid() {
  return crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
}

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[c]!));
}

function readForms(item: Image): SavedForm[] {
  const raw = item.metadata[FORMS_KEY];
  if (!Array.isArray(raw)) return [];
  return raw.filter((x): x is SavedForm => {
    if (!x || typeof x !== "object") return false;
    const v = x as Partial<SavedForm>;
    return typeof v.id === "string" && typeof v.name === "string" && !!v.image && typeof v.image.url === "string";
  });
}

async function reloadToken() {
  const meta = await OBR.player.getMetadata();
  const targetId = meta[TARGET_KEY];
  if (typeof targetId !== "string") return;
  const items = await OBR.scene.items.getItems([targetId]);
  const found = items[0];
  if (found && isImage(found)) {
    token = found;
    forms = readForms(found);

    if (forms.length === 0) {
      const firstForm: SavedForm = {
        id: uid(),
        name: found.name ? `${found.name} (original)` : "Original",
        image: { ...found.image },
        createdAt: Date.now()
      };

      const id = found.id;
      await OBR.scene.items.updateItems([id], items => {
        const item = items[0];
        if (!item || !isImage(item)) return;
        item.metadata[FORMS_KEY] = [firstForm];
      });

      forms = [firstForm];
    }
  }
}

async function persistForms(next: SavedForm[]) {
  if (!token) return;
  const id = token.id;
  await OBR.scene.items.updateItems([id], items => {
    const item = items[0];
    if (!item || !isImage(item)) return;
    item.metadata[FORMS_KEY] = next;
  });
  forms = next;
  await reloadToken();
}

async function applyForm(form: SavedForm) {
  if ((await OBR.player.getRole()) !== "GM" || !token) return;
  const id = token.id;
  await OBR.scene.items.updateItems([id], items => {
    const item = items[0];
    if (!item || !isImage(item)) return;

    // Preserve the token's rendered size when the replacement image has
    // different pixel dimensions.
    const old = item.image;
    if (old.width > 0 && old.height > 0 && form.image.width > 0 && form.image.height > 0) {
      item.scale.x *= old.width / form.image.width;
      item.scale.y *= old.height / form.image.height;
    }
    item.image = { ...form.image };
  });
  await reloadToken();
  render();
}

async function addFromLibrary() {
  if ((await OBR.player.getRole()) !== "GM" || !token) return;
  const picked = await OBR.assets.downloadImages(true, undefined, "CHARACTER");
  if (!picked?.length) return;

  const existingUrls = new Set(forms.map(f => f.image.url));
  const added: SavedForm[] = picked
    .filter(asset => !existingUrls.has(asset.image.url))
    .map(asset => ({
      id: uid(),
      name: asset.name || "Forma",
      image: { ...asset.image },
      createdAt: Date.now()
    }));

  if (added.length) await persistForms([...forms, ...added]);
  render();
}

async function saveCurrent() {
  if (!token) return;
  if (forms.some(f => f.image.url === token!.image.url)) return;
  const name = token.name ? `${token.name} (atual)` : "Forma atual";
  await persistForms([...forms, { id: uid(), name, image: { ...token.image }, createdAt: Date.now() }]);
  render();
}

async function removeForm(id: string) {
  await persistForms(forms.filter(f => f.id !== id));
  render();
}

async function renameForm(id: string) {
  const current = forms.find(f => f.id === id);
  if (!current) return;
  const value = window.prompt("Nome da forma:", current.name)?.trim();
  if (!value) return;
  await persistForms(forms.map(f => f.id === id ? { ...f, name: value } : f));
  render();
}

function render() {
  if (!token) {
    app.innerHTML = `<main><div class="empty">Token não encontrado.</div></main>`;
    return;
  }

  app.innerHTML = `
    <main>
      <header>
        <div><div class="eyebrow">QUICK CHANGE</div><h1>${escapeHtml(token.name || "Token")}</h1></div>
        <button class="iconBtn" id="close" title="Fechar">×</button>
      </header>
      <div class="actions">
        <button class="primary" id="library">＋ Adicionar da biblioteca</button>
        <button id="current">Salvar imagem atual</button>
      </div>
      <div class="hint">As imagens abaixo ficam salvas neste token. Clique em uma para trocar instantaneamente.</div>
      <section class="grid">
        ${forms.length ? forms.map(f => `
          <article class="card" data-apply="${f.id}">
            <img src="${escapeHtml(f.image.url)}" alt="${escapeHtml(f.name)}">
            <div class="cardFoot">
              <span title="${escapeHtml(f.name)}">${escapeHtml(f.name)}</span>
              <div class="mini">
                <button data-rename="${f.id}" title="Renomear">✎</button>
                <button data-remove="${f.id}" title="Remover">×</button>
              </div>
            </div>
          </article>`).join("") : `<div class="empty">Nenhuma forma salva ainda.<br>Adicione imagens da sua biblioteca do Owlbear.</div>`}
      </section>
    </main>`;

  document.querySelector("#close")?.addEventListener("click", () => OBR.popover.close(POPOVER_ID));
  document.querySelector("#library")?.addEventListener("click", addFromLibrary);
  document.querySelector("#current")?.addEventListener("click", saveCurrent);
  document.querySelectorAll<HTMLElement>("[data-apply]").forEach(el => el.addEventListener("click", e => {
    if ((e.target as HTMLElement).closest("button")) return;
    const f = forms.find(x => x.id === el.dataset.apply);
    if (f) applyForm(f);
  }));
  document.querySelectorAll<HTMLElement>("[data-remove]").forEach(el => el.addEventListener("click", e => {
    e.stopPropagation(); removeForm(el.dataset.remove!);
  }));
  document.querySelectorAll<HTMLElement>("[data-rename]").forEach(el => el.addEventListener("click", e => {
    e.stopPropagation(); renameForm(el.dataset.rename!);
  }));
}

OBR.onReady(async () => {
  if ((await OBR.player.getRole()) !== "GM") {
    app.innerHTML = `<main><div class="empty">Quick Change é exclusivo do mestre.</div></main>`;
    return;
  }
  await reloadToken();
  render();
});
