import './ui/ui.css';
import { mountLayout } from './ui/layout';
import { runBootSequence } from './main.boot';

mountLayout(document.getElementById('app')!);
runBootSequence();
