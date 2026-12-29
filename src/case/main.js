import '../shared/base.css';
import './styles.css';
import { startPage, updatePage } from '../shared/page.js';
import { casePage } from '../render/pages.js';

const { slug } = document.documentElement.dataset;
startPage((x) => casePage(x, slug));
addEventListener('scroll', () => updatePage(), { passive: true });
addEventListener('resize', () => updatePage());
addEventListener('load', () => updatePage());
