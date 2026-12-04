// Shared dialog and keyboard guards. Keep all game menus mutually exclusive.
export const GAME_DIALOGS=Object.freeze(['bag-panel','craft-panel','chest-panel','bench-panel','station-panel','caravan-panel','travel-panel','varkhen-trial']);
export function gameModalOpen(doc,except=null){return GAME_DIALOGS.some(id=>id!==except&&Boolean(doc.getElementById(id)?.open));}
export function editingText(event){return Boolean(event.target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName||''));}
export function shortcutBlocked(event,doc,except=null){return Boolean(event.ctrlKey||event.metaKey||event.altKey||editingText(event)||gameModalOpen(doc,except));}
