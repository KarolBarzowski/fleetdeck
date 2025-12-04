import React from 'react';
import { Separator } from '@components/ui/separator';

interface IPageTitleProps {
  title: string;
  titleAddon?: React.ReactNode;
  actions?: React.ReactNode;
  description?: string;
}

const PageTitle: React.FC<IPageTitleProps> = ({ title, actions, titleAddon, description }) => {
  return (
    <div className="space-y-2 mb-4 sm:mb-6 px-2 sm:px-0">
      <div className="flex flex-col items-start">
        <div className="flex w-full items-center justify-between gap-2 sm:gap-4 flex-wrap">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-semibold break-words">{title}</h1>
            {titleAddon}
          </div>
          {actions && <div className="flex-shrink-0">{actions}</div>}
        </div>
        {description && <p className="text-xs sm:text-sm text-muted-foreground max-w-3/4 break-words">{description}</p>}
      </div>
      <Separator />
    </div>
  );
};

export default PageTitle;
