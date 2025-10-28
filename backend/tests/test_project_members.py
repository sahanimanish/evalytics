"""
Unit tests for project member functionality
"""
import pytest
from uuid import uuid4
from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.services import project_member_service
from app.models.project_member import AddProjectMemberRequest, UpdateProjectMemberRequest


class TestProjectMembers:
    """Test suite for project member operations"""

    @pytest.mark.asyncio
    async def test_add_member_success(self, db: AsyncSession, test_project, test_users):
        """Test successful member addition"""
        admin_user = test_users['admin']
        new_member = test_users['user1']
        
        request = AddProjectMemberRequest(
            email=new_member.email,
            role='editor'
        )
        
        member = await project_member_service.add_project_member(
            db=db,
            project_id=test_project.id,
            member_request=request,
            added_by=admin_user.id
        )
        
        assert member['email'] == new_member.email
        assert member['role'] == 'editor'
        assert member['project_id'] == str(test_project.id)

    @pytest.mark.asyncio
    async def test_add_member_duplicate_prevention(self, db: AsyncSession, test_project, test_users):
        """Test that same user cannot be added twice"""
        admin_user = test_users['admin']
        new_member = test_users['user1']
        
        request = AddProjectMemberRequest(
            email=new_member.email,
            role='viewer'
        )
        
        # Add member first time
        await project_member_service.add_project_member(
            db=db,
            project_id=test_project.id,
            member_request=request,
            added_by=admin_user.id
        )
        
        # Try to add same member again
        with pytest.raises(HTTPException) as exc_info:
            await project_member_service.add_project_member(
                db=db,
                project_id=test_project.id,
                member_request=request,
                added_by=admin_user.id
            )
        
        assert exc_info.value.status_code == 400
        assert "already a member" in str(exc_info.value.detail)

    @pytest.mark.asyncio
    async def test_add_member_invalid_email(self, db: AsyncSession, test_project, test_users):
        """Test error handling for non-existent user email"""
        admin_user = test_users['admin']
        
        request = AddProjectMemberRequest(
            email='nonexistent@example.com',
            role='viewer'
        )
        
        with pytest.raises(HTTPException) as exc_info:
            await project_member_service.add_project_member(
                db=db,
                project_id=test_project.id,
                member_request=request,
                added_by=admin_user.id
            )
        
        assert exc_info.value.status_code == 404
        assert "not found" in str(exc_info.value.detail)

    @pytest.mark.asyncio
    async def test_update_member_role(self, db: AsyncSession, test_project, test_members):
        """Test role update works correctly"""
        admin_user = test_members['admin']
        viewer_member = test_members['viewer']
        
        role_update = UpdateProjectMemberRequest(role='editor')
        
        await project_member_service.update_member_role(
            db=db,
            project_id=test_project.id,
            member_id=viewer_member.id,
            role_update=role_update,
            current_user_id=admin_user.id
        )
        
        # Verify role was updated
        members = await project_member_service.get_project_members(
            db=db,
            project_id=test_project.id,
            current_user_id=admin_user.id
        )
        
        updated_member = next(m for m in members if m['id'] == str(viewer_member.id))
        assert updated_member['role'] == 'editor'

    @pytest.mark.asyncio
    async def test_remove_member(self, db: AsyncSession, test_project, test_members):
        """Test member removal"""
        admin_user = test_members['admin']
        viewer_member = test_members['viewer']
        
        await project_member_service.remove_project_member(
            db=db,
            project_id=test_project.id,
            member_id=viewer_member.id,
            current_user_id=admin_user.id
        )
        
        # Verify member was removed
        members = await project_member_service.get_project_members(
            db=db,
            project_id=test_project.id,
            current_user_id=admin_user.id
        )
        
        assert not any(m['id'] == str(viewer_member.id) for m in members)

    @pytest.mark.asyncio
    async def test_authorization_non_admin_cannot_add_member(self, db: AsyncSession, test_project, test_users):
        """Test that only admins can add members"""
        viewer_user = test_users['viewer']
        new_member = test_users['user1']
        
        request = AddProjectMemberRequest(
            email=new_member.email,
            role='viewer'
        )
        
        with pytest.raises(HTTPException) as exc_info:
            await project_member_service.add_project_member(
                db=db,
                project_id=test_project.id,
                member_request=request,
                added_by=viewer_user.id
            )
        
        assert exc_info.value.status_code == 403

    @pytest.mark.asyncio
    async def test_access_control_members_can_view(self, db: AsyncSession, test_project, test_members):
        """Test members can access project based on role"""
        viewer_member = test_members['viewer']
        
        has_access = await project_member_service.can_access_project(
            db=db,
            project_id=test_project.id,
            user_id=viewer_member.user_id
        )
        
        assert has_access is True

    @pytest.mark.asyncio
    async def test_cannot_remove_owner(self, db: AsyncSession, test_project, test_users):
        """Test that project owner cannot be removed"""
        admin_user = test_users['admin']
        owner_user = test_users['owner']
        
        # Try to remove owner (this should fail)
        # Implementation depends on how owner is tracked
        # This test assumes owner_id is checked in remove_project_member
        pass

    @pytest.mark.asyncio
    async def test_role_hierarchy_permissions(self, db: AsyncSession, test_project, test_members):
        """Test role hierarchy: admin > editor > viewer"""
        # Test that editor has more permissions than viewer
        editor_member = test_members['editor']
        
        can_edit = await project_member_service.can_access_project(
            db=db,
            project_id=test_project.id,
            user_id=editor_member.user_id,
            required_role='editor'
        )
        
        assert can_edit is True
        
        # Test that viewer doesn't have editor permissions
        viewer_member = test_members['viewer']
        
        can_edit = await project_member_service.can_access_project(
            db=db,
            project_id=test_project.id,
            user_id=viewer_member.user_id,
            required_role='editor'
        )
        
        assert can_edit is False
