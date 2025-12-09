import { Dispatch, SetStateAction } from 'react';

export interface PageActiveProps {
  setActivePage: Dispatch<SetStateAction<string>>;
}
