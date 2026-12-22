import type { ReactNode } from 'react'

export interface ViewerIcons {
  previousPage?: ReactNode
  nextPage?: ReactNode
  zoomOut?: ReactNode
  zoomIn?: ReactNode
  fitWidth?: ReactNode
  fitPage?: ReactNode
  rotateLeft?: ReactNode
  rotateRight?: ReactNode
  download?: ReactNode
  settings?: ReactNode
}

function SvgIcon({ children }: { children: ReactNode }) {
  return (
    <svg
      className="krpdf-icon-svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export const defaultIcons: Required<
  Omit<ViewerIcons, 'fitWidth' | 'fitPage'>
> & Pick<ViewerIcons, 'fitWidth' | 'fitPage'> = {
  previousPage: (
    <SvgIcon>
      <path d="M14.5 6.5 9 12l5.5 5.5" />
    </SvgIcon>
  ),
  nextPage: (
    <SvgIcon>
      <path d="M9.5 6.5 15 12l-5.5 5.5" />
    </SvgIcon>
  ),
  zoomOut: (
    <SvgIcon>
      <path d="M6 12h12" />
    </SvgIcon>
  ),
  zoomIn: (
    <SvgIcon>
      <path d="M12 6v12M6 12h12" />
    </SvgIcon>
  ),
  fitWidth: undefined,
  fitPage: undefined,
  rotateLeft: (
    <SvgIcon>
      <path d="M4.5 12a7.5 7.5 0 1 0 7.5-7.5c-2.2 0-4.2.9-5.6 2.3L4.5 8.5" />
      <path d="M4.5 4.25V8.5h4.25" />
    </SvgIcon>
  ),
  rotateRight: (
    <SvgIcon>
      <path d="M19.5 12a7.5 7.5 0 1 1-7.5-7.5c2.2 0 4.2.9 5.6 2.3L19.5 8.5" />
      <path d="M19.5 4.25V8.5h-4.25" />
    </SvgIcon>
  ),
  download: (
    <SvgIcon>
      <path d="M12 4.5V15" />
      <path d="M8 11.25 12 15.25l4-4" />
      <path d="M4.5 16.5v1.75A1.75 1.75 0 0 0 6.25 20h11.5a1.75 1.75 0 0 0 1.75-1.75V16.5" />
    </SvgIcon>
  ),
  settings: (
    <SvgIcon>
      <circle cx="12" cy="12" r="2.8" />
      <path d="M9.42 6.4Q10.16 5.98 10.2 5.13L10.26 4.11Q10.3 3.26 11.15 3.26L12.85 3.26Q13.7 3.26 13.74 4.11L13.8 5.13Q13.84 5.98 14.58 6.4L15.56 6.97Q16.3 7.39 17.05 7.01L17.96 6.55Q18.72 6.16 19.14 6.9L19.99 8.37Q20.42 9.1 19.7 9.57L18.85 10.12Q18.14 10.58 18.14 11.43L18.14 12.57Q18.14 13.42 18.85 13.88L19.7 14.43Q20.42 14.9 19.99 15.63L19.14 17.1Q18.72 17.84 17.96 17.45L17.05 16.99Q16.3 16.61 15.56 17.03L14.58 17.6Q13.84 18.02 13.8 18.87L13.74 19.89Q13.7 20.74 12.85 20.74L11.15 20.74Q10.3 20.74 10.26 19.89L10.2 18.87Q10.16 18.02 9.42 17.6L8.44 17.03Q7.7 16.61 6.95 16.99L6.04 17.45Q5.28 17.84 4.86 17.1L4.01 15.63Q3.58 14.9 4.3 14.43L5.15 13.88Q5.86 13.42 5.86 12.57L5.86 11.43Q5.86 10.58 5.15 10.12L4.3 9.57Q3.58 9.1 4.01 8.37L4.86 6.9Q5.28 6.16 6.04 6.55L6.95 7.01Q7.7 7.39 8.44 6.97Z" />
    </SvgIcon>
  ),
}
