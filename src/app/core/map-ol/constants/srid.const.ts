import { environment } from '@env/environment';

export const SRID = {
  VN2000: {
    code: 'VN2000',
    name: 'VN2000',
    project: environment.SRID,
  },
  WGS84: {
    code: 'WGS84',
    name: 'WGS84',
    project: 'EPSG:4326',
  },
};
