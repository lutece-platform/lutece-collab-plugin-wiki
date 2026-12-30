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
package fr.paris.lutece.plugins.wiki.business;

import java.sql.Timestamp;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import fr.paris.lutece.plugins.wiki.business.item.AbstractWikiItem;
import fr.paris.lutece.plugins.wiki.business.item.IWikiItemDAO;
import fr.paris.lutece.plugins.wiki.business.item.WikiItemFactory;
import fr.paris.lutece.plugins.wiki.business.item.WikiItemType;
import fr.paris.lutece.plugins.wiki.business.permission.IWikiItemAttributePermissionDAO;
import fr.paris.lutece.plugins.wiki.business.permission.IWikiItemUserPermissionDAO;
import fr.paris.lutece.plugins.wiki.business.permission.WikiItemAttributePermission;
import fr.paris.lutece.plugins.wiki.business.permission.WikiItemUserPermission;
import fr.paris.lutece.plugins.wiki.business.revision.IRevisionDAO;
import fr.paris.lutece.plugins.wiki.business.revision.Revision;
import fr.paris.lutece.plugins.wiki.business.suggestedrevision.ISuggestedRevisionDAO;
import fr.paris.lutece.plugins.wiki.business.suggestedrevision.SuggestedRevision;
import fr.paris.lutece.plugins.wiki.business.suggestedrevision.SuggestionStatus;
import fr.paris.lutece.portal.service.plugin.Plugin;
import fr.paris.lutece.portal.service.plugin.PluginService;
import fr.paris.lutece.test.LuteceTestCase;
import fr.paris.lutece.util.sql.DAOUtil;
import fr.paris.lutece.portal.service.util.AppException;
import jakarta.inject.Inject;

/**
 * Runs every query of the DAOs of the wiki, without the caches of the Home classes
 */
class WikiDAOTest extends LuteceTestCase
{
    private static final String VIEW = "VIEW";
    private static final String EDIT = "EDIT";
    private static final String GUID = "wiki-dao-test-guid";
    private static final String ATTRIBUTE = "wiki-dao-test-attribute";
    private static final int UNKNOWN_ID = 999999999;

    @Inject
    private IWikiItemDAO _itemDAO;
    @Inject
    private IRevisionDAO _revisionDAO;
    @Inject
    private ISuggestedRevisionDAO _suggestionDAO;
    @Inject
    private IWikiItemUserPermissionDAO _userPermissionDAO;
    @Inject
    private IWikiItemAttributePermissionDAO _attributePermissionDAO;

    private Plugin _plugin;
    private AbstractWikiItem _book;
    private AbstractWikiItem _page;

    @BeforeEach
    void createItems( )
    {
        _plugin = PluginService.getPlugin( "wiki" );
        _book = createItem( WikiItemType.BOOK, "wiki-dao-test-book", null, 1 );
        _page = createItem( WikiItemType.PAGE, "wiki-dao-test-page", _book.getId( ), 2 );
    }

    @AfterEach
    void deleteItems( )
    {
        // The page and the rows attached to both items follow
        _itemDAO.delete( _book.getId( ), _plugin );
        assertTrue( _itemDAO.load( _page.getId( ), _plugin ).isEmpty( ) );
        assertTrue( _userPermissionDAO.selectByUser( GUID, _plugin ).isEmpty( ) );
    }

    @Test
    void testItems( )
    {
        AbstractWikiItem stored = _itemDAO.load( _page.getId( ), _plugin ).orElseThrow( );
        assertEquals( "wiki-dao-test-page", stored.getCode( ) );
        assertEquals( WikiItemType.PAGE, stored.getType( ) );
        assertEquals( Integer.valueOf( _book.getId( ) ), stored.getIdParent( ) );
        assertTrue( stored.isPublished( ) );
        assertNull( _itemDAO.load( _book.getId( ), _plugin ).orElseThrow( ).getIdParent( ) );

        assertTrue( ids( _itemDAO.selectWikiItemsByType( WikiItemType.BOOK, _plugin ) ).contains( _book.getId( ) ) );
        assertEquals( List.of( _page.getId( ) ), ids( _itemDAO.selectWikiItemsByParent( _book.getId( ), _plugin ) ) );
        assertEquals( List.of( _page.getId( ) ), ids( _itemDAO.selectWikiItemsByParentAndType( _book.getId( ), WikiItemType.PAGE, _plugin ) ) );
        assertTrue( _itemDAO.selectWikiItemsByParentAndType( _book.getId( ), WikiItemType.CHAPTER, _plugin ).isEmpty( ) );
        assertEquals( List.of( _page.getId( ) ), ids( _itemDAO.selectWikiItemsByParentIds( List.of( _book.getId( ), _page.getId( ) ), _plugin ) ) );
        assertEquals( 2, _itemDAO.selectWikiItemsByIds( List.of( _book.getId( ), _page.getId( ) ), _plugin ).size( ) );
        assertEquals( _page.getId( ), _itemDAO.selectByCode( "wiki-dao-test-page", _plugin ).orElseThrow( ).getId( ) );
    }

    @Test
    void testUpdateSetsTheDateOfModification( )
    {
        AbstractWikiItem stored = _itemDAO.load( _page.getId( ), _plugin ).orElseThrow( );
        Timestamp dateCreation = new Timestamp( 1_000_000_000_000L );
        stored.setDateCreation( dateCreation );
        stored.setDateModification( dateCreation );
        stored.setIsPublished( false );
        stored.setCode( "wiki-dao-test-page-2" );
        _itemDAO.store( stored, _plugin );

        AbstractWikiItem updated = _itemDAO.load( _page.getId( ), _plugin ).orElseThrow( );
        assertEquals( "wiki-dao-test-page-2", updated.getCode( ) );
        assertFalse( updated.isPublished( ) );
        assertEquals( dateCreation, updated.getDateCreation( ) );
        // The item has no getter for this date: the table does not set it by itself on every database
        try ( DAOUtil daoUtil = new DAOUtil( "SELECT date_modification FROM wiki_item WHERE id_item = ?", _plugin ) )
        {
            daoUtil.setInt( 1, _page.getId( ) );
            daoUtil.executeQuery( );
            assertTrue( daoUtil.next( ) );
            assertTrue( daoUtil.getTimestamp( 1 ).after( dateCreation ) );
        }
    }

    @Test
    void testRevisions( )
    {
        assertEquals( 1, _revisionDAO.getNextRevisionNumber( _page.getId( ), _plugin ) );
        Revision first = createRevision( 1 );
        _revisionDAO.setAllNotCurrent( _page.getId( ), _plugin );
        assertNull( _revisionDAO.loadCurrentRevision( _page.getId( ), _plugin ) );
        Revision second = createRevision( 2 );

        assertEquals( 3, _revisionDAO.getNextRevisionNumber( _page.getId( ), _plugin ) );
        assertEquals( second.getId( ), _revisionDAO.loadCurrentRevision( _page.getId( ), _plugin ).getId( ) );
        assertFalse( _revisionDAO.load( first.getId( ), _plugin ).orElseThrow( ).getIsCurrent( ) );
        assertEquals( "content é 😀 2", _revisionDAO.load( second.getId( ), _plugin ).orElseThrow( ).getContent( ) );
        assertEquals( List.of( second.getId( ), first.getId( ) ),
                _revisionDAO.selectRevisionsByEntity( _page.getId( ), _plugin ).stream( ).map( Revision::getId ).toList( ) );
        assertEquals( 2, _revisionDAO.selectRevisionsByEntityIdsAndPeriod( List.of( _page.getId( ) ), new Timestamp( 0L ), _plugin ).size( ) );
        assertEquals( 2, _revisionDAO.selectRevisionsByEntityIdsAndPeriod( List.of( _page.getId( ) ), null, _plugin ).size( ) );
        assertEquals( second.getId( ),
                _revisionDAO.loadBatchByEntityAndRevisionNumber( List.of( new int [ ] {
                        _page.getId( ), 2
                } ), _plugin ).get( _page.getId( ) + "_2" ).getId( ) );
    }

    @Test
    void testSuggestions( )
    {
        SuggestedRevision suggestion = new SuggestedRevision( );
        suggestion.setEntityId( _page.getId( ) );
        suggestion.setTitle( "title" );
        suggestion.setContent( "content" );
        suggestion.setAuthorGuid( GUID );
        suggestion.setStatus( SuggestionStatus.PENDING );
        _suggestionDAO.insert( suggestion, _plugin );

        assertEquals( "content", _suggestionDAO.load( suggestion.getId( ), _plugin ).orElseThrow( ).getContent( ) );
        assertEquals( 1, _suggestionDAO.countPendingByEntity( _page.getId( ), _plugin ) );
        assertEquals( Map.of( _page.getId( ), 1 ), _suggestionDAO.countPendingByEntities( List.of( _page.getId( ), _book.getId( ) ), _plugin ) );
        assertTrue( _suggestionDAO.selectAllPending( _plugin ).stream( ).anyMatch( s -> s.getId( ) == suggestion.getId( ) ) );
        assertEquals( 1, _suggestionDAO.selectByAuthor( GUID, _plugin ).size( ) );
        assertTrue( _suggestionDAO.selectPendingByEntityAndAuthor( _page.getId( ), GUID, _plugin ).isPresent( ) );

        suggestion.setStatus( SuggestionStatus.APPROVED );
        suggestion.setReviewer( "reviewer" );
        _suggestionDAO.updateStatus( suggestion, _plugin );
        assertEquals( 0, _suggestionDAO.countPendingByEntity( _page.getId( ), _plugin ) );
        assertNotNull( _suggestionDAO.load( suggestion.getId( ), _plugin ).orElseThrow( ).getDateReview( ) );

        _suggestionDAO.delete( suggestion.getId( ), _plugin );
        assertTrue( _suggestionDAO.load( suggestion.getId( ), _plugin ).isEmpty( ) );
    }

    @Test
    void testUserPermissionGrantedTwiceIsKeptOnce( )
    {
        _userPermissionDAO.insert( userPermission( _page.getId( ), "First name", VIEW ), _plugin );
        _userPermissionDAO.insert( userPermission( _page.getId( ), "Second name", VIEW ), _plugin );
        _userPermissionDAO.insert( userPermission( _page.getId( ), "First name", EDIT ), _plugin );

        List<WikiItemUserPermission> list = _userPermissionDAO.selectByItemAndType( _page.getId( ), VIEW, _plugin );
        assertEquals( 1, list.size( ) );
        assertEquals( "First name", list.get( 0 ).getUserDisplayName( ) );
        assertEquals( 2, _userPermissionDAO.selectByUser( GUID, _plugin ).size( ) );

        _userPermissionDAO.delete( _page.getId( ), GUID, VIEW, _plugin );
        assertTrue( _userPermissionDAO.selectByItemAndType( _page.getId( ), VIEW, _plugin ).isEmpty( ) );
    }

    @Test
    void testUserPermissionOnUnknownItemIsNotInserted( )
    {
        _userPermissionDAO.insert( userPermission( UNKNOWN_ID, "Name", VIEW ), _plugin );
        assertTrue( _userPermissionDAO.selectByItemAndType( UNKNOWN_ID, VIEW, _plugin ).isEmpty( ) );
    }

    @Test
    void testUserPermissionTooLongIsAnError( )
    {
        WikiItemUserPermission permission = userPermission( _page.getId( ), "Name", "TOO-LONG-FOR-THE-COLUMN" );
        assertThrows( AppException.class, ( ) -> _userPermissionDAO.insert( permission, _plugin ) );
    }

    @Test
    void testAttributePermissionGrantedTwiceIsKeptOnce( )
    {
        WikiItemAttributePermission permission = new WikiItemAttributePermission( );
        permission.setIdItem( _page.getId( ) );
        permission.setAttributeName( ATTRIBUTE );
        permission.setAttributeValue( "value" );
        permission.setAttributeLabel( "label" );
        permission.setPermissionType( VIEW );
        _attributePermissionDAO.insert( permission, _plugin );
        _attributePermissionDAO.insert( permission, _plugin );

        assertEquals( 1, _attributePermissionDAO.selectByItemAndType( _page.getId( ), VIEW, _plugin ).size( ) );
        assertEquals( 1, _attributePermissionDAO.selectByAttributeValues( Map.of( ATTRIBUTE, "value", "other", "value" ), _plugin ).size( ) );

        _attributePermissionDAO.delete( _page.getId( ), ATTRIBUTE, "value", VIEW, _plugin );
        assertTrue( _attributePermissionDAO.selectByItemAndType( _page.getId( ), VIEW, _plugin ).isEmpty( ) );
    }

    private AbstractWikiItem createItem( WikiItemType type, String strCode, Integer nIdParent, int nOrder )
    {
        AbstractWikiItem item = WikiItemFactory.create( type );
        item.setCode( strCode );
        item.setType( type );
        item.setIsPublished( true );
        item.setViewRole( "none" );
        item.setEditRole( "none" );
        item.setIdParent( nIdParent );
        item.setOrder( nOrder );
        _itemDAO.insert( item, _plugin );
        return item;
    }

    private Revision createRevision( int nNumber )
    {
        Revision revision = new Revision( );
        revision.setEntityId( _page.getId( ) );
        revision.setRevisionNumber( nNumber );
        revision.setTitle( "title " + nNumber );
        revision.setContent( "content é 😀 " + nNumber );
        revision.setIsCurrent( true );
        _revisionDAO.insert( revision, _plugin );
        return revision;
    }

    private static WikiItemUserPermission userPermission( int nIdItem, String strName, String strType )
    {
        WikiItemUserPermission permission = new WikiItemUserPermission( );
        permission.setIdItem( nIdItem );
        permission.setUserGuid( GUID );
        permission.setUserDisplayName( strName );
        permission.setPermissionType( strType );
        return permission;
    }

    private static List<Integer> ids( List<AbstractWikiItem> list )
    {
        return list.stream( ).map( AbstractWikiItem::getId ).toList( );
    }
}
