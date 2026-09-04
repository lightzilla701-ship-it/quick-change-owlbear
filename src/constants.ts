export const ID = "com.lukinha.quick-change";
export const FORMS_KEY = `${ID}/forms`;
export const TARGET_KEY = `${ID}/target`;
export const POPOVER_ID = `${ID}/forms-popover`;

export type SavedForm = {
  id: string;
  name: string;
  image: { width: number; height: number; mime: string; url: string };
  createdAt: number;
};
