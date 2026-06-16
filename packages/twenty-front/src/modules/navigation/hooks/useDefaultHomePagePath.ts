import { currentUserState } from '@/auth/states/currentUserState';
import { metadataStoreStatusFamilySelector } from '@/metadata-store/states/metadataStoreStatusFamilySelector';
import { useSortedNavigationMenuItems } from '@/navigation-menu-item/display/hooks/useSortedNavigationMenuItems';
import { getFirstObjectNavigationMenuItemLink } from '@/navigation/utils/getFirstObjectNavigationMenuItemLink';
import { objectMetadataItemsSelector } from '@/object-metadata/states/objectMetadataItemsSelector';
import { useObjectPermissions } from '@/object-record/hooks/useObjectPermissions';
import { useAtomFamilySelectorValue } from '@/ui/utilities/state/jotai/hooks/useAtomFamilySelectorValue';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
import { viewsSelector } from '@/views/states/selectors/viewsSelector';
import { useMemo } from 'react';
import { AppPath, SettingsPath } from 'twenty-shared/types';
import { getSettingsPath, isDefined } from 'twenty-shared/utils';

export const useDefaultHomePagePath = () => {
  const currentUser = useAtomStateValue(currentUserState);
  const { objectPermissionsByObjectMetadataId } = useObjectPermissions();

  const objectMetadataItemsStatus = useAtomFamilySelectorValue(
    metadataStoreStatusFamilySelector,
    'objectMetadataItems',
  );
  const navigationMenuItemsStatus = useAtomFamilySelectorValue(
    metadataStoreStatusFamilySelector,
    'navigationMenuItems',
  );

  const objectMetadataItems = useAtomStateValue(objectMetadataItemsSelector);
  const views = useAtomStateValue(viewsSelector);
  const { workspaceNavigationMenuItemsSorted } = useSortedNavigationMenuItems();

  const firstObjectNavigationMenuItemLink = useMemo(
    () =>
      getFirstObjectNavigationMenuItemLink({
        workspaceNavigationMenuItemsSorted,
        objectMetadataItems,
        views,
        objectPermissionsByObjectMetadataId,
      }),
    [
      objectMetadataItems,
      objectPermissionsByObjectMetadataId,
      views,
      workspaceNavigationMenuItemsSorted,
    ],
  );

  const defaultHomePagePath = useMemo(() => {
    if (!isDefined(currentUser)) {
      return AppPath.SignInUp;
    }

    // The navigation menu drives the redirect, and it is loaded after the
    // minimal-metadata fast path. Stay on the index route until both object
    // metadata and navigation menu items are loaded, otherwise the redirect
    // would resolve against an incomplete menu.
    const isMetadataLoaded =
      objectMetadataItemsStatus === 'up-to-date' &&
      navigationMenuItemsStatus === 'up-to-date';

    if (!isMetadataLoaded) {
      return AppPath.Index;
    }

    if (isDefined(firstObjectNavigationMenuItemLink)) {
      return firstObjectNavigationMenuItemLink;
    }

    // No object the user can read is present in the navigation menu, so there
    // is no object home to land on (e.g. a user with no readable objects).
    return getSettingsPath(SettingsPath.ProfilePage);
  }, [
    currentUser,
    objectMetadataItemsStatus,
    navigationMenuItemsStatus,
    firstObjectNavigationMenuItemLink,
  ]);

  return { defaultHomePagePath };
};
