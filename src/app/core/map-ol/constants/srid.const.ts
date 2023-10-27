import { environment } from '@env/environment';

export const SRID = {
  VN2000: {
    code: 'GCS_VN_2000',
    name: 'GCS_VN_2000',
    project: environment.SRID,
  },
  WGS84: {
    code: 'WGS84',
    name: 'WGS84',
    project: 'EPSG:4326',
  },
  WGS3857: {
    code: 'WGS84',
    name: 'WGS84',
    project: 'EPSG:3857',
  },
};
