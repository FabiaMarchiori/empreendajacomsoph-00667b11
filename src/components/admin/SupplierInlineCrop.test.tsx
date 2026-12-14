import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { SupplierInlineCrop } from './SupplierInlineCrop';
import { cropRecipe, newDraft, panDraft } from './supplier-image-crop';
const draft = {...newDraft({naturalWidth:1200,naturalHeight:800} as HTMLImageElement),sourceURL:'https://i.imgur.com/original.png'};
beforeEach(()=>{vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue({beginPath:vi.fn(),arc:vi.fn(),clip:vi.fn(),drawImage:vi.fn(),fillRect:vi.fn()} as unknown as CanvasRenderingContext2D);vi.spyOn(HTMLCanvasElement.prototype,'toBlob').mockImplementation(callback=>callback(new Blob(['processed'],{type:'image/webp'})));});
afterEach(()=>{cleanup();vi.restoreAllMocks();});
function setup(kind:'logo'|'mockup'='logo'){const onConfirm=vi.fn(),onCancel=vi.fn();render(<SupplierInlineCrop kind={kind} draft={draft} loading={false} disabled={false} error="" onRetry={()=>{}} onCancel={onCancel} onConfirm={onConfirm}/>);return {onConfirm,onCancel};}
describe('inline supplier image crop',()=>{
 it('uses the circular preview and applies zoom without modifying the incoming draft',async()=>{const {onConfirm}=setup();fireEvent.change(screen.getByLabelText('Zoom da edição'),{target:{value:'2'}});fireEvent.click(screen.getByRole('button',{name:'Confirmar recorte'}));await waitFor(()=>expect(onConfirm).toHaveBeenCalled());expect(onConfirm.mock.calls[0][0].zoom).toBe(2);expect(draft.zoom).toBe(1);expect(screen.getByLabelText('Prévia circular da logo')).toBeInTheDocument();});
 it('cancels without committing a crop',()=>{const {onConfirm,onCancel}=setup('mockup');expect(screen.getByLabelText('Prévia vertical do mockup')).toBeInTheDocument();fireEvent.change(screen.getByLabelText('Posição horizontal da edição'),{target:{value:'90'}});fireEvent.click(screen.getByRole('button',{name:'Cancelar'}));expect(onCancel).toHaveBeenCalled();expect(onConfirm).not.toHaveBeenCalled();});
 it('confirms mockup framing and zoom in the inline controls', async () => {
   const { onConfirm } = setup('mockup');
   const editor = screen.getByRole('group', { name: 'Ajustar recorte do mockup' });
   expect(editor).toContainElement(screen.getByLabelText('Prévia vertical do mockup'));
   expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
   fireEvent.click(screen.getByRole('button', { name: 'Preencher tela' }));
   fireEvent.change(screen.getByLabelText('Zoom da edição'), { target: { value: '2.5' } });
   expect(screen.getByRole('button', { name: 'Preencher tela' })).toHaveAttribute('aria-pressed', 'true');
   expect(onConfirm).not.toHaveBeenCalled();
   fireEvent.click(screen.getByRole('button', { name: 'Confirmar recorte' }));
   await waitFor(() => expect(onConfirm).toHaveBeenCalledWith(expect.objectContaining({ fit: 'cover', zoom: 2.5 })));
 });
 it('keeps pointer drags inside source bounds and records the original recipe',()=>{const moved=panDraft({...draft,zoom:2},10000,-10000,240,240);expect(moved.x).toBe(0);expect(moved.y).toBe(100);expect(cropRecipe(moved,'mockup')).toMatchObject({version:1,sourceWidth:1200,sourceHeight:800,outputWidth:720,outputHeight:1280,sourceURL:draft.sourceURL});});
 it('does not apply an image if export fails',async()=>{vi.spyOn(HTMLCanvasElement.prototype,'toBlob').mockImplementation(()=>{throw new DOMException('Canvas blocked','SecurityError');});const {onConfirm}=setup();fireEvent.click(screen.getByRole('button',{name:'Confirmar recorte'}));await screen.findByRole('alert');expect(onConfirm).not.toHaveBeenCalled();});
});
