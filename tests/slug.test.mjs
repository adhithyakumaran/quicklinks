import {test} from 'node:test';import assert from 'node:assert/strict';
const safeSlug=s=>/^[a-z0-9][a-z0-9-]{2,63}$/.test(s);
test('accepts standard links',()=>assert.equal(safeSlug('my-portfolio'),true));
test('rejects URLs and HTML',()=>{for(const s of ['../foo','<script>','XXA','ab','abc/def'])assert.equal(safeSlug(s),false)});
