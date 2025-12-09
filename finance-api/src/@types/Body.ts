export type Body<T> = { Body: T };

export type Param<T> = {
  Params: T;
};

export type ParamWithId = Param<{ id: string }>;
