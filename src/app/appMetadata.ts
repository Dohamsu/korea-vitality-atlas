export const appMetadata = {
  title: 'Korea Vitality Atlas',
  description:
    'A static, no-server atlas prototype for exploring population vitality signals across South Korean municipalities.',
  dataSourcePlaceholder: 'Sample data prototype',
  disclaimer:
    'Current data is a limited development sample. Scores are project-defined and are not official government statistics.',
} as const;

export const getAppMetadata = () => appMetadata;
