import {useContext} from 'react';
import {ErrorBoundaryContext} from 'context';

export const useHandleError = () => useContext(ErrorBoundaryContext);
