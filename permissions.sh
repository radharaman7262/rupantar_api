#!/bin/bash

#cp -r /var/www/vhosts/auroscholar.org/vendor /var/www/vhosts/auroscholar.org/dev.auroscholar.org/
#cp -r /var/www/vhosts/auroscholar.org/node_modules /var/www/vhosts/auroscholar.org/dev.auroscholar.org/
#rm -rf /var/www/vhosts/auroscholar.org/node_modules
#rm -rf /var/www/vhosts/auroscholar.org/vendor
#chown auroscholar:psaserv /var/www/vhosts/auroscholar.org/dev.auroscholar.org/ -R
#chmod -R gu+w /var/www/vhosts/auroscholar.org/dev.auroscholar.org/storage
#chmod -R guo+w /var/www/vhosts/auroscholar.org/dev.auroscholar.org/storage
#chmod -R gu+w /var/www/vhosts/auroscholar.org/dev.auroscholar.org/cache
#chmod -R guo+w /var/www/vhosts/auroscholar.org/dev.auroscholar.org/bootstrap/cache

#cp -r /var/www/vhosts/auroscholar.org/pipeline_backup/vendor /var/www/vhosts/auroscholar.org/httpdocs/
#cp -r /var/www/vhosts/auroscholar.org/node_modules /var/www/vhosts/auroscholar.org/httpdocs/
#rm -rf /var/www/vhosts/auroscholar.org/node_modules
cd /var/www/vhosts/auroscholar.org/httpdocs && /opt/plesk/php/7.4/bin/php -d memory_limit=2048M /usr/lib/plesk-9.0/composer.phar update >> composerLcustom.log

cp -r /var/www/vhosts/auroscholar.org/pipeline_backup/uploads /var/www/vhosts/auroscholar.org/httpdocs/
cp -r /var/www/vhosts/auroscholar.org/pipeline_backup/.env /var/www/vhosts/auroscholar.org/httpdocs/
rm -rf /var/www/vhosts/auroscholar.org/pipeline_backup

chown auroscholar:psaserv /var/www/vhosts/auroscholar.org/httpdocs/ -R
chmod -R gu+w /var/www/vhosts/auroscholar.org/httpdocs/storage
chmod -R guo+w /var/www/vhosts/auroscholar.org/httpdocs/storage
#chmod -R gu+w /var/www/vhosts/auroscholar.org/httpdocs/cache
chmod -R guo+w /var/www/vhosts/auroscholar.org/httpdocs/bootstrap/cache
