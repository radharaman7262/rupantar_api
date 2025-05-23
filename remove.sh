#!/bin/bash

#cp -r /var/www/html/.env /var/www/temp/
#cp /var/www/html/node_modules /var/www/temp/
#cp -r /var/www/html/storage /var/www/temp/

#rm -rf /var/www/html/bootstrap/cache
#rm -rf /var/www/html/storage
cp -r /var/www/vhosts/auroscholar.org/httpdocs/vendor /var/www/vhosts/auroscholar.org/pipeline_backup
#cp -r /var/www/vhosts/auroscholar.org/httpdocs/node_modules /var/www/vhosts/auroscholar.org/
cp -r /var/www/vhosts/auroscholar.org/httpdocs/public/uploads /var/www/vhosts/auroscholar.org/pipeline_backup
cp -r /var/www/vhosts/auroscholar.org/httpdocs/.env /var/www/vhosts/auroscholar.org/pipeline_backup
rm -rf /var/www/vhosts/auroscholar.org/httpdocs/*
rm -rf /var/www/vhosts/auroscholar.org/httpdocs/.editorconfig
rm -rf /var/www/vhosts/auroscholar.org/httpdocs/.env
rm -rf /var/www/vhosts/auroscholar.org/httpdocs/.env.example
rm -rf /var/www/vhosts/auroscholar.org/httpdocs/.gitattributes
rm -rf /var/www/vhosts/auroscholar.org/httpdocs/.gitignore
rm -rf /var/www/vhosts/auroscholar.org/httpdocs/.htaccess
rm -rf /var/www/vhosts/auroscholar.org/httpdocs/.styleci.yml
#rm -rf /var/www/vhosts/auroscholar.org/dev.auroscholar.org/*
#rm -rf /var/www/vhosts/auroscholar.org/dev.auroscholar.org/.htaccess

#mkdir /var/www/vhosts/auroscholar.org/httpdocs/dev