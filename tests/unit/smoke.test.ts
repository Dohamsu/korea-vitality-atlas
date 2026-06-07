import { describe, expect, it } from 'vitest';

import { getAppMetadata } from '../../src/app/appMetadata';

describe('app smoke', () => {
  it('imports the app metadata', () => {
    expect(getAppMetadata()).toMatchObject({
      title: 'Korea Vitality Atlas',
      dataSourcePlaceholder: 'Sample data prototype',
    });
  });
});
