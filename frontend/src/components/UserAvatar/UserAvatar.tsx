import { Avatar, AvatarFallback } from '@components/ui/avatar';
import { cn } from '@lib/utils';
import { IEmployee } from 'employees-types';
import { IUser } from 'users-types';

const UserAvatar = ({ user, big }: { user: IUser | IEmployee; big?: boolean }) => {
  const initials = user.firstName
    ? user.firstName.charAt(0).toUpperCase() + user.lastName.charAt(0).toUpperCase()
    : '';

  return (
    <Avatar
      className={cn('rounded-full', {
        'h-8 w-8': !big,
        'h-16 w-16': big,
      })}
    >
      <AvatarFallback
        className={cn({
          'text-xl': big,
        })}
      >
        {initials}
      </AvatarFallback>
    </Avatar>
  );
};

export default UserAvatar;
