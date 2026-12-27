import { css } from "@umbraco-cms/backoffice/external/lit";

export const progressStyles = css`
  .progress {
    display: block;
    flex: none;
    width: 150px;
    height: 6px;
    border-radius: 3px;
    background-color: var(--uui-color-border);
    overflow: hidden;
  }

  .progress span {
    display: block;
    height: 100%;
    border-radius: 3px;
    background-color: var(--uui-color-selected);
    transition: width 1s linear;
  }

  .progress.unknown span {
    width: 40%;
    animation: progress-slide 1.6s ease-in-out infinite alternate;
  }

  @keyframes progress-slide {
    to {
      transform: translateX(150%);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .progress span {
      transition: none;
    }

    .progress.unknown span {
      animation: none;
    }
  }
`;
