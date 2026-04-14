import type {NavigationProp, ParamListBase} from '@react-navigation/native';

/**
 * Whether any navigator in the chain has a route named `screenName`
 * (same walk as popBackToConfirmOrder in AllServices).
 */
export function stackContainsScreen(
  nav: NavigationProp<ParamListBase>,
  screenName: string,
): boolean {
  let current: NavigationProp<ParamListBase> | undefined = nav;

  while (current) {
    const routes = current.getState()?.routes ?? [];
    if (routes.some(r => r.name === screenName)) {
      return true;
    }

    current = current.getParent() as NavigationProp<ParamListBase> | undefined;
  }

  return false;
}
