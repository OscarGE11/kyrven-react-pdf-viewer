import type { ThemeRegistration } from 'shiki';

export const kyrvenCodeTheme: ThemeRegistration = {
  name: 'kyrven-carbon',
  type: 'dark',
  fg: '#ededed',
  bg: '#0f1012',
  settings: [
    {
      scope: ['comment', 'punctuation.definition.comment'],
      settings: { foreground: '#6c7078' },
    },
    {
      scope: ['punctuation', 'meta.brace', 'keyword.operator.assignment', 'keyword.operator.expression'],
      settings: { foreground: '#7c8089' },
    },
    {
      scope: ['keyword', 'storage.type', 'storage.modifier'],
      settings: { foreground: '#f2b866' },
    },
    {
      scope: ['entity.name.function', 'support.class.component', 'entity.name.tag', 'entity.name.type'],
      settings: { foreground: '#ffffff', fontStyle: 'bold' },
    },
    {
      scope: ['entity.other.attribute-name', 'meta.object-literal.key', 'variable.other.property'],
      settings: { foreground: '#d4d6dc' },
    },
    {
      scope: ['string', 'string.quoted', 'punctuation.definition.string'],
      settings: { foreground: '#7ce86b' },
    },
    {
      scope: ['constant.numeric', 'constant.language.boolean', 'constant.language'],
      settings: { foreground: '#2cff05' },
    },
    {
      scope: ['variable', 'variable.parameter'],
      settings: { foreground: '#ededed' },
    },
  ],
};
