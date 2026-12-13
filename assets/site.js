document.documentElement.classList.add("js");

const navigation = document.querySelector('#navigazione');
const menuButton = document.querySelector('.menu-toggle');
const submenu = document.querySelector('#sottomenu');
const submenuButton = document.querySelector('.submenu-toggle');
const mobile = window.matchMedia('(max-width: 900px)');

function setSubmenu(open) {
  submenu.hidden = !open;
  submenuButton.setAttribute('aria-expanded', String(open));
}

function setNavigation(open) {
  navigation.hidden = mobile.matches && !open;
  menuButton.setAttribute('aria-expanded', String(open));
  if (!open) setSubmenu(false);
}

setNavigation(false);
mobile.addEventListener('change', () => setNavigation(false));
menuButton.addEventListener('click', () => setNavigation(navigation.hidden));
submenuButton.addEventListener('click', () => setSubmenu(submenu.hidden));

document.addEventListener('click', (event) => {
  if (!event.target.closest('.has-submenu')) setSubmenu(false);
  if (!event.target.closest('.site-header')) setNavigation(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (!submenu.hidden) {
    setSubmenu(false);
    submenuButton.focus();
  } else if (mobile.matches && !navigation.hidden) {
    setNavigation(false);
    menuButton.focus();
  }
});
