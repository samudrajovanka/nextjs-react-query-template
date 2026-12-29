import type { PaginationMeta } from './pagination';

export type ValidationIssue = {
  path: string;
  message: string;
};

export type ErrorGeneralResponse = {
  success: false;
  message: string;
  type: string;
  validations?: ValidationIssue[] | Record<string, string>;
};

export type SuccessGeneralResponse = {
  success: true;
  message: string;
};

export type SuccessResponseData<SuccessData> = SuccessGeneralResponse & {
  data: SuccessData;
  meta?: {
    pagination?: PaginationMeta;
  };
};
