/*
 * Copyright (c) 2002-2026, City of Paris
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions
 * are met:
 *
 *  1. Redistributions of source code must retain the above copyright notice
 *     and the following disclaimer.
 *
 *  2. Redistributions in binary form must reproduce the above copyright notice
 *     and the following disclaimer in the documentation and/or other materials
 *     provided with the distribution.
 *
 *  3. Neither the name of 'Mairie de Paris' nor 'Lutece' nor the names of its
 *     contributors may be used to endorse or promote products derived from
 *     this software without specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDERS OR CONTRIBUTORS BE
 * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE
 * POSSIBILITY OF SUCH DAMAGE.
 *
 * License 1.0
 */
package fr.paris.lutece.plugins.wiki.service.cache;

import fr.paris.lutece.portal.service.util.RepeatedErrorLog;
import javax.cache.CacheException;

import jakarta.annotation.PostConstruct;
import jakarta.enterprise.context.ApplicationScoped;

import fr.paris.lutece.plugins.wiki.business.item.WikiItemType;
import fr.paris.lutece.portal.service.cache.AbstractCacheableService;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;

@ApplicationScoped
public class WikiCacheService extends AbstractCacheableService<String, Object>
{
    private static final Logger LOGGER = LogManager.getLogger( );
    private static final RepeatedErrorLog CACHE_ERRORS = new RepeatedErrorLog( LOGGER );
    private static final String CACHE_NAME = "wikiCacheService";

    private static final String KEY_SEPARATOR = ":";
    private static final String KEY_PREFIX = "wiki" + KEY_SEPARATOR;

    private static final String OP_LIST = "list";
    private static final String OP_BY_CODE = "by_code";
    private static final String OP_BY_PARENT = "by_parent";
    private static final String OP_CURRENT = "current";
    private static final String ENTITY_REVISION = "revision";

    WikiCacheService( )
    {
    }

    @PostConstruct
    public void init( )
    {
        initCache( CACHE_NAME, String.class, Object.class );
    }

    /**
     * {@inheritDoc}
     */
    @Override
    public String getName( )
    {
        return CACHE_NAME;
    }

    /**
     * Builds a cache key from the given components
     *
     * @param components
     *            the components of the key
     * @return the cache key
     */
    private String buildKey( String... components )
    {
        StringBuilder keyBuilder = new StringBuilder( KEY_PREFIX );
        for ( int i = 0; i < components.length; i++ )
        {
            if ( i > 0 )
            {
                keyBuilder.append( KEY_SEPARATOR );
            }
            keyBuilder.append( components [i] );
        }
        return keyBuilder.toString( );
    }

    /**
     * {@inheritDoc}
     */
    @Override
    public void put( String key, Object value )
    {
        if ( isCacheEnable( ) && isCacheAvailable( ) )
        {
            try
            {
                super.put( key, value );
            }
            catch( CacheException | IllegalStateException e )
            {
                CACHE_ERRORS.error( "put", "The cache of the wiki cannot be written, the database is used", e );
            }
        }
    }

    /**
     * {@inheritDoc}
     */
    @Override
    public Object get( String key )
    {
        if ( isCacheEnable( ) && isCacheAvailable( ) )
        {
            try
            {
                return super.get( key );
            }
            catch( CacheException | IllegalStateException e )
            {
                CACHE_ERRORS.error( "get", "The cache of the wiki cannot be read, the database is used", e );
            }
        }
        return null;
    }

    /**
     * {@inheritDoc}
     */
    @Override
    public boolean remove( String key )
    {
        if ( isCacheEnable( ) && isCacheAvailable( ) )
        {
            try
            {
                return super.remove( key );
            }
            catch( CacheException | IllegalStateException e )
            {
                CACHE_ERRORS.error( "remove", "An item cannot be removed from the cache of the wiki, the other instances may keep a stale value", e );
            }
        }
        return false;
    }

    private boolean isCacheAvailable( )
    {
        return _cache != null && !_cache.isClosed( );
    }

    /**
     * Gets the cache key for a wiki item by ID
     *
     * @param nId
     *            the item ID
     * @return the cache key
     */
    public String getWikiItemCacheKey( int nId )
    {
        return buildKey( "item", String.valueOf( nId ) );
    }

    /**
     * Gets the cache key for a wiki item by code
     *
     * @param strCode
     *            the item code
     * @return the cache key
     */
    public String getWikiItemByCodeCacheKey( String strCode )
    {
        return buildKey( "item", OP_BY_CODE, strCode );
    }

    /**
     * Gets the cache key for wiki items by type
     *
     * @param type
     *            the wiki item type
     * @return the cache key
     */
    public String getWikiItemListByTypeCacheKey( WikiItemType type )
    {
        return buildKey( "item", OP_LIST, "type", type.name( ) );
    }

    /**
     * Gets the cache key for wiki items by parent
     *
     * @param nIdParent
     *            the parent ID
     * @return the cache key
     */
    public String getWikiItemListByParentCacheKey( int nIdParent )
    {
        return buildKey( "item", OP_LIST, OP_BY_PARENT, String.valueOf( nIdParent ) );
    }

    /**
     * Gets the cache key for a revision
     *
     * @param nIdRevision
     *            the revision ID
     * @return the cache key
     */
    public String getRevisionCacheKey( int nIdRevision )
    {
        return buildKey( ENTITY_REVISION, String.valueOf( nIdRevision ) );
    }

    /**
     * Gets the cache key for the current revision of an entity
     *
     * @param nEntityId
     *            the entity ID
     * @return the cache key
     */
    public String getCurrentRevisionCacheKey( int nEntityId )
    {
        return buildKey( ENTITY_REVISION, OP_CURRENT, String.valueOf( nEntityId ) );
    }
}
