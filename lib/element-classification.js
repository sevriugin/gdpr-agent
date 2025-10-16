export const ELEMENT_CLASSIFICATION = [
    // Primary actions — Reject
    {target: 'text', pattern: /reject|decline|disagree|deny/, type: 'reject-all'},
    {target: 'attrs', pattern: /without-agreeing/, type: 'reject-all'},
    // Primary actions — Agree
    {target: 'text', pattern: /accept|agree|allow|consent|ok/, type: 'accept-all'},
    {target: 'attrs', pattern: /agree/, type: 'accept-all'},
    // Configuration / settings
    {target: 'text', pattern: /configure|manage|customize|settings|preferences/, type: 'configure'},
    {target: 'attrs', pattern: /learn-more/, type: 'configure'},
    // Save/apply actions
    {target: 'text', pattern: /save|confirm|apply/, type: 'save'},
    // Layers
    {target: 'text', pattern: /purpose|category/, type: 'purpose'},
    {target: 'text', pattern: /vendor|partner|provider/, type: 'vendor'},
    // Toggles (attributes)
    {target: 'attrs', pattern: /checkbox|toggle|switch/, type: 'toggle'},
];
