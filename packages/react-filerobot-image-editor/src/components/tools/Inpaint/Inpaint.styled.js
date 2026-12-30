/** External Dependencies */
import styled, { css } from 'styled-components';
import Button from '@scaleflex/ui/core/button';
import Input from '@scaleflex/ui/core/input';

const StyledInpaintWrapper = styled.div`
  display: flex;
  justify-content: ${({ alignment }) => alignment || 'center'};
  align-items: flex-end;
  gap: 3px;
  flex-wrap: wrap;
`;

const StyledInpaintInput = styled(Input)`
  width: 200px;
  max-width: 200px;
`;

const StyledButton = styled(Button)`
  margin-left: 12px;
`;

export {
  StyledInpaintWrapper,
  StyledInpaintInput,
  StyledButton,
};
